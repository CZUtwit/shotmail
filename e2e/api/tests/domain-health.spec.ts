import { test, expect, type APIRequestContext } from '@playwright/test';
import { createTestAddress, deleteAddress, hashPassword, TEST_DOMAIN, WORKER_URL, WORKER_GZIP_URL } from '../../fixtures/test-helpers';

const admin = '/admin/domain_health';
const ip = '192.0.2.91';
const defaults = {
  scheduled: false, autoPause: false, pausedDomains: [], telegramChatId: '',
  createPerMinute: 0, createPerDay: 0, receivePerMinute: 0, storageMiB: 0,
};
async function save(request: APIRequestContext, settings: object, url = WORKER_URL) {
  const res = await request.post(url + admin + '/settings', { data: { ...defaults, ...settings } });
  expect(res.ok(), await res.text()).toBeTruthy();
}
const read = async (request: APIRequestContext) => (await request.get(admin)).json();
const probe = async (request: APIRequestContext, mode: string, fail = false) => {
  const res = await request.post(admin + '/check', { headers: {
    'x-test-mx': mode, 'x-test-alert-failure': fail ? 'sendMessage' : '',
  } });
  expect(await res.json()).toEqual({ checked: 2, alertFailed: fail });
  return Number(res.headers()['x-test-alert-count']);
};
async function deliver(request: APIRequestContext, to: string, body = 'Original body', url = WORKER_URL) {
  const from = 'sender@example.org';
  const raw = `From: ${from}\r\nTo: ${to}\r\nSubject: Quota test\r\n\r\n${body}`;
  const res = await request.post(url + '/__test/receive_mail', {
    data: { from, to, raw, record_another_worker: true, record_telegram: true },
  });
  expect(res.ok()).toBeTruthy();
  return res.json();
}

test.afterEach(async ({ request }) => {
  expect((await request.post('/__test/reset_domain_health')).ok()).toBeTruthy();
});

test('all health endpoints require admin access', async ({ request }) => {
  const headers = { 'x-test-enforce-admin': 'true' };
  expect((await request.get(admin, { headers })).status()).toBe(401);
  for (const path of ['/check', '/settings', '/reset_ip']) {
    expect((await request.post(admin + path, { headers, data: {} })).status()).toBe(401);
  }
});

test('cron clears expired counters, respects opt-in and runs without automatic mail cleanup', async ({ request }) => {
  const tick = async () => (await request.post('/__test/health_cron')).json();
  expect(await tick()).toEqual({ cleaned: true, alerts: 0 });
  expect((await read(request)).domains[0].check).toBeNull();
  await save(request, { scheduled: true, autoPause: true, telegramChatId: '-1234' });
  expect(await tick()).toEqual({ cleaned: true, alerts: 0 });
  expect(await tick()).toEqual({ cleaned: true, alerts: 1 });
  expect((await read(request)).domains[0].paused).toBe(true);
});

test('signed-in random creation shares IP quota and IPv6 reset accepts equivalent spellings', async ({ request }) => {
  const original = await (await request.get('/admin/user_settings')).json();
  const data = { email: `health-${Date.now()}@${TEST_DOMAIN}`, password: hashPassword('test-password-123') };
  const headers = { 'cf-connecting-ip': '2001:db8::2' };
  try {
    await request.post('/admin/user_settings', { data: { ...original, enable: true, enableMailVerify: false, maxAddressCount: 0 } });
    expect((await request.post('/user_api/register', { data })).ok()).toBe(true);
    const { jwt } = await (await request.post('/user_api/login', { data })).json();
    await save(request, { createPerDay: 1 });
    const first = await request.post('/user_api/random_address', { headers: { ...headers, 'x-user-token': jwt }, data: {} });
    expect(first.ok(), await first.text()).toBeTruthy();
    expect((await request.post('/api/new_address', { headers, data: {} })).status()).toBe(429);
    expect((await request.post(admin + '/reset_ip', { data: { ip: '999.123.123.123' } })).status()).toBe(400);
    expect((await request.post(admin + '/reset_ip', { data: { ip: '2001:0DB8:0:0:0:0:0:2' } })).ok()).toBeTruthy();
    const retry = await request.post('/api/new_address', { headers, data: {} });
    expect(retry.ok()).toBeTruthy();
    await deleteAddress(request, (await retry.json()).jwt);
    await request.delete('/admin/delete_address/' + (await first.json()).address_id);
  } finally {
    await request.post('/admin/user_settings', { data: original });
  }
});

test('defaults are passive and invalid settings leave them unchanged', async ({ request }) => {
  for (const data of [{ createPerDay: -1 }, { receivePerMinute: 1.5 }, { pausedDomains: ['other.test'] },
    { telegramChatId: 'group' }, { autoPause: 1 }, { storageMiB: '100' }]) {
    expect((await request.post(admin + '/settings', { data: { ...defaults, ...data } })).status()).toBe(400);
  }
  expect((await read(request)).settings).toEqual(defaults);
  expect((await read(request)).domains[0].check).toBeNull();
});

test('manual pause applies to explicit, random and subdomain creation without stopping delivery', async ({ request }) => {
  const existing = await createTestAddress(request, 'health');
  try {
    await save(request, { pausedDomains: [TEST_DOMAIN.toUpperCase()] });
    const settings = await (await request.get('/open_api/settings')).json();
    expect(settings.domains).toContain(TEST_DOMAIN);
    expect(settings.pausedDomains).toEqual([TEST_DOMAIN]);
    expect(settings.telegramChatId).toBeUndefined();
    for (const domain of [TEST_DOMAIN, 'a.' + TEST_DOMAIN]) {
      for (const path of ['/api/new_address', '/admin/new_address']) {
        const res = await request.post(path, { data: { name: 'paused', domain }, headers: { 'x-lang': 'en' } });
        expect(res.status()).toBe(400);
        expect(await res.text()).toMatch(/paused/);
      }
    }
    const random = await (await request.post('/api/new_address', { data: {} })).json();
    expect(random.address).toMatch(/@manual\.example\.com$/);
    await deleteAddress(request, random.jwt);
    expect((await deliver(request, existing.address)).success).toBeTruthy();
    const { domains } = await read(request);
    expect(domains[0].received).toBeGreaterThan(0);
    expect(domains[0].latest).toBeTruthy();
    await save(request, { pausedDomains: settings.domains });
    expect((await request.post('/api/new_address', { data: {} })).status()).toBe(400);
  } finally {
    await deleteAddress(request, existing.jwt);
  }
});

test('MX pause and recovery notify once per transition, with no change on resolver errors', async ({ request }) => {
  await save(request, { autoPause: true, telegramChatId: '-12345' });
  expect(await probe(request, 'missing')).toBe(0);
  expect((await read(request)).domains[0].paused).toBe(false);
  expect(await probe(request, 'missing')).toBe(1);
  expect((await read(request)).domains[0].paused).toBe(true);
  expect(await probe(request, 'missing')).toBe(0);
  expect(await probe(request, 'offline')).toBe(0);
  expect((await read(request)).domains[0].paused).toBe(true);
  expect(await probe(request, 'ok')).toBe(1);
  expect((await read(request)).domains[0]).toMatchObject({ paused: false, check: { hosts: ['mx.example.com'] } });
});

test('alert failure is reported and recovery respects manual pause', async ({ request }) => {
  await save(request, { pausedDomains: [TEST_DOMAIN], autoPause: true, telegramChatId: '12345' });
  await probe(request, 'missing');
  await probe(request, 'missing', true);
  await probe(request, 'ok');
  expect((await read(request)).domains[0]).toMatchObject({ paused: true, check: { unhealthy: false } });
});

for (const limit of ['createPerDay', 'createPerMinute']) {
  test(`${limit} is atomic across parallel requests and can be reset for just one IP`, async ({ request }) => {
    await save(request, { [limit]: 1 });
    const create = (addr = ip) => request.post('/api/new_address', {
      data: {}, headers: { 'cf-connecting-ip': addr },
    });
    const results = await Promise.all([create(), create(), create()]);
    expect(results.map(res => res.status()).sort()).toEqual([200, 429, 429]);
    expect(Number(results.find(res => res.status() === 429)?.headers()['retry-after'])).toBeGreaterThan(0);
    expect((await read(request)).overLimit[limit]).toBe(1);
    const other = await create('192.0.2.92');
    expect(other.ok()).toBeTruthy();
    expect((await request.post(admin + '/reset_ip', { data: { ip } })).ok()).toBeTruthy();
    const retry = await create();
    expect(retry.ok()).toBeTruthy();
    expect((await create('192.0.2.92')).status()).toBe(429);
    for (const res of [results.find(res => res.ok())!, other, retry]) await deleteAddress(request, (await res.json()).jwt);
  });
}

test('mailbox rate rejects before forwarding and notifications', async ({ request }) => {
  const box = await createTestAddress(request, 'incoming');
  try {
    await save(request, { receivePerMinute: 1 });
    expect((await deliver(request, box.address)).success).toBe(true);
    expect(await deliver(request, box.address)).toMatchObject({
      success: false, rejected: 'Mailbox delivery rate exceeded', forwardedTo: [], telegramCalls: [], workerCalls: [],
    });
    expect((await read(request)).overLimit.receivePerMinute).toBe(1);
  } finally {
    await deleteAddress(request, box.jwt);
  }
});

test('parallel delivery respects the byte limit and deletion frees space', async ({ request }) => {
  const box = await createTestAddress(request, 'storage');
  try {
    await save(request, { storageMiB: 1 });
    const send = () => deliver(request, box.address, '邮'.repeat(190000));
    const results = await Promise.all([send(), send()]);
    expect(results.filter(item => item.success)).toHaveLength(1);
    expect(results.find(item => !item.success)?.rejected).toBe('Mailbox storage limit exceeded');
    expect((await request.delete('/admin/clear_inbox/' + box.address_id)).ok()).toBeTruthy();
    expect((await send()).success).toBe(true);
  } finally {
    await deleteAddress(request, box.jwt);
  }
});

test('gzip quota counts stored bytes including legacy plaintext', async ({ request }) => {
  test.skip(!WORKER_GZIP_URL, 'Requires gzip Worker');
  const box = await createTestAddress(request, 'mixed', TEST_DOMAIN, WORKER_GZIP_URL);
  try {
    await save(request, { storageMiB: 1 }, WORKER_GZIP_URL);
    const send = () => deliver(request, box.address, 'a'.repeat(600000), WORKER_GZIP_URL);
    expect((await send()).success).toBeTruthy();
    expect((await send()).success).toBeTruthy();
    for (let i = 0; i < 2; i++) {
      const res = await request.post(WORKER_GZIP_URL + '/__test/seed_mail', {
        data: { address: box.address, raw: 'a'.repeat(530000) },
      });
      expect(res.ok()).toBeTruthy();
    }
    expect((await send()).rejected).toBe('Mailbox storage limit exceeded');
  } finally {
    await request.post(WORKER_GZIP_URL + '/__test/reset_domain_health');
    await request.delete(WORKER_GZIP_URL + '/admin/delete_address/' + box.address_id);
  }
});
