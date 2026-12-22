import { expect, test, type APIRequestContext } from '@playwright/test';
import { createHash } from 'node:crypto';
import { deleteAddress, hashPassword, TEST_DOMAIN } from '../../fixtures/test-helpers';

const url = '/admin/ip_blacklist';
const guard = { enabled: true, maxRequests: 2, windowMinutes: 10, blockMinutes: 60 };
const ip = '192.0.2.35';
const settings = async (request: APIRequestContext) => (await request.get(url + '/settings')).json();
const list = async (request: APIRequestContext) => (await (await request.get(url + '/blocks')).json()).results;
const create = (request: APIRequestContext, addr = ip) =>
  request.post('/api/new_address', { headers: { 'cf-connecting-ip': addr }, data: {} });

async function enable(request: APIRequestContext, overrides = {}) {
  const data = { ...await settings(request), creationGuard: guard, ...overrides };
  expect((await request.post(url + '/settings', { data })).ok()).toBeTruthy();
}

let original: object;
test.beforeEach(async ({ request }) => { original = await settings(request); });
test.afterEach(async ({ request }) => {
  expect((await request.post(url + '/settings', { data: original })).ok()).toBeTruthy();
});

test('guard is opt-in, validates integer bounds and protects admin actions', async ({ request }) => {
  expect((await settings(request)).creationGuard).toEqual({ ...guard, enabled: false, maxRequests: 20 });
  const headers = { 'x-test-enforce-admin': 'true' };
  expect((await request.get(url + '/blocks', { headers })).status()).toBe(401);
  expect((await request.post(url + '/blocks', { headers, data: {} })).status()).toBe(401);
  for (const data of [{ query: 'a'.repeat(65) }, { query: {} }, { source: 'bot' }, { offset: 0.5 }, []]) {
    expect((await request.post(url + '/blocks', { data })).status(), JSON.stringify(data)).toBe(400);
  }
  expect((await request.post(url + '/unblock', { headers, data: {} })).status()).toBe(401);
  expect((await request.post(url + '/unblock', { data: { id: 'ip_blacklist_settings', started: 1 } })).status()).toBe(400);
  expect((await request.get(url + '/blocks?offset=-1')).status()).toBe(400);
  for (const bad of [{ enabled: 'true' }, { maxRequests: 0 }, { maxRequests: 501 },
    { blockMinutes: 43201 }, { windowMinutes: 1441 }, { blockMinutes: 1.2 }]) {
    const data = { ...original, creationGuard: { ...guard, ...bad } };
    expect((await request.post(url + '/settings', { data })).status()).toBe(400);
  }
  await enable(request);
  const legacy = { ...original, creationGuard: undefined };
  expect((await request.post(url + '/settings', { data: legacy })).ok()).toBe(true);
  expect((await settings(request)).creationGuard).toEqual(guard);
  const spoof = { 'cf-connecting-ip': 'invalid', 'x-forwarded-for': ip, 'x-real-ip': ip };
  expect((await request.post('/api/new_address', { headers: spoof, data: {} })).status()).toBe(403);
  expect(await list(request)).toEqual([]);
});

test('admins can filter active blocks across pages with literal, case-insensitive search', async ({ request }) => {
  await enable(request, { creationGuard: { ...guard, maxRequests: 1 } });
  for (let n = 0; n <= 20; n++) {
    const headers = { 'cf-connecting-ip': n === 0 ? '2001:db8::1' : '192.0.2.' + n };
    const attempt = () => request.post('/api/new_address', { headers, data: { domain: 'invalid.example' } });
    expect((await attempt()).status()).toBe(400);
    expect((await attempt()).status()).toBe(429);
  }
  const first = await request.get(url + '/blocks?source=ip');
  expect(first.headers()['cache-control']).toContain('no-store');
  const { results, total, serverTime, hasMore } = await first.json();
  expect(results).toHaveLength(20);
  expect(total).toBe(21);
  expect(hasMore).toBe(true);
  const last = await (await request.get(url + '/blocks?offset=20')).json();
  expect(last).toMatchObject({ total, hasMore: false });
  expect(last.results).toHaveLength(1);
  expect(last.results[0].started).toBeLessThanOrEqual(serverTime);
  expect(results.map(row => row.id)).not.toContain(last.results[0].id);
  const search = async (query: string, source = 'all', offset = 0) =>
    (await request.post(url + '/blocks', { data: { query, source, offset } })).json();
  expect(await search(' DB8:: ')).toMatchObject({ total: 1, results: [{ label: '2001:db8::1' }] });
  expect(await search('192.0.2.1', 'ip')).toMatchObject({ total: 11 });
  expect(await search('192.', 'telegram')).toMatchObject({ total: 0, results: [] });
  expect(await search('%')).toMatchObject({ total: 0, results: [] });
  expect(await search('192.', 'ip', 20)).toMatchObject({ total: 20, results: [], hasMore: false });
});

test('parallel requests block only the offending IP and do not affect reading or extend expiry', async ({ request }) => {
  await enable(request);
  const results = await Promise.all(Array.from({ length: 8 }, () => create(request)));
  const allowed = results.filter(r => r.ok());
  try {
    expect(allowed).toHaveLength(2);
    expect(results.filter(r => r.status() === 429)).toHaveLength(6);
    const [block] = await list(request);
    expect(block).toMatchObject({ source: 'ip', label: ip, attempts: 3 });
    expect(block.expires - block.started).toBe(3600);
    const retry = await create(request);
    expect(retry.status()).toBe(429);
    expect(Number(retry.headers()['retry-after'])).toBeGreaterThan(0);
    expect(await list(request)).toEqual([block]);
    const headers = { 'cf-connecting-ip': ip, Authorization: 'Bearer ' + (await allowed[0].json()).jwt };
    expect((await request.get('/api/mails?limit=10&offset=0', { headers })).ok()).toBeTruthy();
    const other = await create(request, '192.0.2.36');
    expect(other.ok()).toBe(true);
    allowed.push(other);
    const release = (started: number) => request.post(url + '/unblock', { data: { id: block.id, started } });
    expect(await (await release(block.started - 1)).json()).toEqual({ removed: false });
    expect(await (await release(block.started)).json()).toEqual({ removed: true });
    expect(await list(request)).toEqual([]);
    const next = await create(request);
    expect(next.ok()).toBe(true);
    allowed.push(next);
  } finally {
    for (const res of allowed) await deleteAddress(request, (await res.json()).jwt);
  }
});

test('rolling window drops old attempts, expired blocks work without cron and disabling clears state', async ({ request }) => {
  await enable(request);
  const attempt = async () => (await request.post('/api/new_address', {
    headers: { 'cf-connecting-ip': ip }, data: { domain: 'invalid.example' },
  })).status();
  const age = async () => expect((await request.post('/__test/age_creation_guard')).ok()).toBe(true);
  expect(await attempt()).toBe(400);
  expect(await attempt()).toBe(400);
  await age();
  expect(await attempt()).toBe(400);
  expect(await attempt()).toBe(429);
  await age();
  expect(await list(request)).toEqual([]);
  expect(await attempt()).toBe(400);
  expect(await attempt()).toBe(400);
  expect(await attempt()).toBe(429);
  await request.post(url + '/settings', { data: original });
  await enable(request);
  expect(await list(request)).toEqual([]);
  expect(await attempt()).toBe(400);
});

test('trusted IPs bypass auto-blocking while the strict allowlist remains enforced', async ({ request }) => {
  await enable(request, { enableWhitelist: true, whitelist: [ip] });
  for (let i = 0; i < 4; i++) {
    const response = await create(request);
    expect(response.ok()).toBe(true);
    await deleteAddress(request, (await response.json()).jwt);
  }
  expect((await create(request, '192.0.2.1')).status()).toBe(403);
  expect(await list(request)).toEqual([]);
});

test('quick creation and public creation share one normalized IPv6 identity', async ({ request }) => {
  const users = await (await request.get('/admin/user_settings')).json();
  const data = { email: 'guard-' + Date.now() + '@' + TEST_DOMAIN, password: hashPassword('test-password-123') };
  await enable(request, { creationGuard: { ...guard, maxRequests: 1 } });
  try {
    await request.post('/admin/user_settings', { data: { ...users, enable: true, enableMailVerify: false, maxAddressCount: 0 } });
    expect((await request.post('/user_api/register', { data })).ok()).toBe(true);
    const { jwt } = await (await request.post('/user_api/login', { data })).json();
    const headers = { 'x-user-token': jwt, 'cf-connecting-ip': '2001:db8::2' };
    const first = await request.post('/user_api/random_address', { data: {}, headers });
    expect(first.ok()).toBe(true);
    await request.delete('/admin/delete_address/' + (await first.json()).address_id);
    expect((await create(request, '2001:0db8:0:0:0:0:0:2')).status()).toBe(429);
    expect((await request.post('/user_api/random_address', { data: {}, headers })).status()).toBe(429);
    expect(await list(request)).toHaveLength(1);
  } finally {
    await request.post('/admin/user_settings', { data: users });
  }
});

test('Telegram webhook tracks each sender separately, never its shared server IP', async ({ request }) => {
  await enable(request, { creationGuard: { ...guard, maxRequests: 1 } });
  const headers = {
    'x-test-news-mock': 'record',
    'cf-connecting-ip': ip,
    'x-telegram-bot-api-secret-token': createHash('sha256')
      .update('shotmail-telegram-webhook:e2e-telegram-test-token').digest('hex').slice(0, 32),
  };
  const send = (id: number) => request.post('/telegram/webhook', {
    headers, data: { update_id: Date.now(), message: {
      message_id: Date.now(), from: { id, is_bot: false, first_name: 'Example' },
      chat: { type: 'private', id }, text: '/new sample@invalid.example',
      entities: [{ type: 'bot_command', offset: 0, length: 4 }],
    } },
  });
  for (const id of [123450, 123450, 123451]) expect((await send(id)).ok()).toBe(true);
  expect(await list(request)).toEqual([expect.objectContaining({ source: 'telegram', label: '123450', attempts: 2 })]);
  const web = await create(request);
  expect(web.ok()).toBe(true);
  await deleteAddress(request, (await web.json()).jwt);
});

test('blocking a prefix redemption does not consume the code or block replaying its result', async ({ request }) => {
  const headers = { 'cf-connecting-ip': ip };
  await enable(request, { creationGuard: { ...guard, maxRequests: 1 } });
  const codes = await request.post('/admin/redeem_codes/batch', {
    data: { count: 1, redeem_type: 'address_prefix_once', value: 'vip', enabled: true,
      expires_at: new Date(Date.now() + 3600000).toISOString() },
  });
  const [code] = (await codes.json()).codes;
  const lookup = await request.get('/admin/redeem_codes', {
    params: { query: code, redeem_type: 'address_prefix_once', limit: 10, offset: 0 },
  });
  const [row] = (await lookup.json()).results;
  const redeem = () => request.post('/redeem_api/redeem', { headers, data: { code, domain: TEST_DOMAIN } });
  try {
    const first = await create(request);
    await deleteAddress(request, (await first.json()).jwt);
    expect((await redeem()).status()).toBe(429);
    const [block] = await list(request);
    expect((await request.post(url + '/unblock', { data: block })).ok()).toBe(true);
    const result = await redeem();
    expect(result.ok()).toBe(true);
    const mailbox = await result.json();
    expect((await create(request)).status()).toBe(429);
    expect((await (await redeem()).json()).address).toBe(mailbox.address);
    await deleteAddress(request, mailbox.jwt);
  } finally {
    await request.delete('/admin/redeem_codes/' + row.id);
  }
});
