import { expect, test } from '@playwright/test';
import { configureStarSender, starAccount } from '../../fixtures/star-helpers';
import { createTestAddress, deleteAddress } from '../../fixtures/test-helpers';

test('login and explicit server activation are required', async ({ request }) => {
  const account = await starAccount(request);
  const path = '/user_api/star_reward/start';
  try {
    const headers = { 'x-test-star-id': '42' };
    expect((await request.post(path, { headers })).status()).toBe(401);
    expect((await request.post(path, { headers: { 'x-user-token': account.jwt } })).status()).toBe(403);
    const settings = await request.get('/open_api/settings', { headers });
    expect((await settings.json()).enableStarReward).toBe(true);
    expect(await settings.text()).not.toContain('fixture-only');
  } finally {
    await account.remove();
  }
});

test('a reward sender does not enable registration email or accept foreign sender domains', async ({ request }) => {
  const restore = await configureStarSender(request);
  const headers = { 'x-test-star-id': '42' };
  try {
    const settings = await (await request.get('/admin/user_settings')).json();
    const save = (verifyMailSender: string) => request.post('/admin/user_settings', {
      headers, data: { ...settings, enable: true, enableMailVerify: false, verifyMailSender },
    });
    expect((await save('admin@invalid.example.org')).status()).toBe(400);
    expect((await save(settings.verifyMailSender)).ok()).toBeTruthy();
    const res = await request.post('/user_api/verify_code', { headers, data: { email: 'other@test.example.com' } });
    expect(res.status()).toBe(403);
    expect(res.headers()['x-test-recipient']).toBeUndefined();
  } finally {
    await restore();
  }
});

test('invalid, expired, wrong-user and replayed states fail before GitHub or email', async ({ request }) => {
  const restore = await configureStarSender(request);
  const a = await starAccount(request);
  const b = await starAccount(request);
  try {
    const state = await a.start();
    const wrong = await b.post('verify', { state, code: 'test' });
    expect(wrong.status()).toBe(400);
    expect(wrong.headers()['x-test-github-calls']).toBe('0');
    const missing = await a.post('verify', { state, code: 'test', starred: true }, 'missing');
    expect(missing.status()).toBe(403);
    expect(missing.headers()['x-test-inbox-code']).toBeUndefined();
    const replay = await a.post('verify', { state, code: 'test' });
    expect(replay.status()).toBe(400);
    expect(replay.headers()['x-test-github-calls']).toBe('0');
    const expired = await a.start();
    await a.advance(610);
    expect((await a.post('verify', { state: expired, code: 'test' })).status()).toBe(400);
    const outage = await a.post('verify', { state: await a.start(), code: 'test' }, 'offline');
    expect(outage.status()).toBe(502);
    expect(outage.headers()['x-test-inbox-code']).toBeUndefined();
  } finally {
    await a.remove();
    await b.remove();
    await restore();
  }
});

test('verified code is delivered privately, single-use and bound to both identities', async ({ request }) => {
  const restore = await configureStarSender(request);
  const a = await starAccount(request);
  const b = await starAccount(request, a.githubId);
  try {
    const data = { code: 'auth', state: await a.start(), user_email: b.email, email: b.email };
    const responses = await Promise.all([a.post('verify', data), a.post('verify', data)]);
    expect(responses.map(r => r.status()).sort()).toEqual([200, 400]);
    const sent = responses.find(r => r.ok())!;
    expect(sent.headers()['x-test-recipient']).toBe(a.email);
    const code = sent.headers()['x-test-inbox-code'];
    expect(code).toMatch(/^SM-[A-F0-9]{32}$/);
    expect(await sent.json()).toEqual({ success: true, expiresIn: 900, retryAfter: 60 });
    const sendbox = await request.get('/admin/sendbox?limit=20&offset=0');
    expect(sendbox.ok()).toBeTruthy();
    expect(await sendbox.text()).not.toContain(code);
    expect((await a.post('start')).status()).toBe(429);
    expect((await b.post('redeem', { code, user_id: a.id })).status()).toBe(400);
    const duplicate = await b.post('verify', { state: await b.start(), code: 'auth' });
    expect(duplicate.status()).toBe(409);
    expect(duplicate.headers()['x-test-inbox-code']).toBeUndefined();
    expect((await request.post('/redeem_api/query', { data: { code } })).status()).toBe(400);
    const results = await Promise.all([a.post('redeem', { code }), a.post('redeem', { code })]);
    expect(results.map(r => r.status()).sort()).toEqual([200, 400]);
    await b.advance(3600);
    await a.advance(3600);
    expect((await b.post('verify', { state: await b.start(), code: 'test' })).status()).toBe(409);
    expect(await (await a.post('start')).json()).toEqual({ error: 'activated' });
  } finally {
    await a.remove();
    await b.remove();
    await restore();
  }
});

test('failed delivery, replaced codes and expired codes cannot be used', async ({ request }) => {
  const restore = await configureStarSender(request);
  const a = await starAccount(request);
  const send = async (mode: string) => {
    const res = await a.post('verify', { code: 'auth', state: await a.start() }, mode);
    expect(res.status()).toBe(mode === 'bounce' ? 502 : 200);
    return res.headers()['x-test-inbox-code'];
  };
  try {
    const bounced = await send('bounce');
    expect(bounced).toBeTruthy();
    expect((await a.post('redeem', { code: bounced })).status()).toBe(400);
    await a.advance(61);
    const first = await send('starred');
    await a.advance(61);
    const second = await send('starred');
    expect((await a.post('redeem', { code: first })).status()).toBe(400);
    await a.advance(901);
    expect((await a.post('redeem', { code: second })).status()).toBe(400);
  } finally {
    await a.remove();
    await restore();
  }
});

test('permanent quota exemption covers random creation and binding but preserves IP limits', async ({ request }) => {
  const restore = await configureStarSender(request);
  const a = await starAccount(request);
  const extra = await createTestAddress(request, 'reward-bind');
  const headers = { 'x-user-token': a.jwt, 'cf-connecting-ip': '192.0.2.74' };
  const created: number[] = [];
  const create = async (random = true) => {
    const res = random
      ? await request.post('/user_api/random_address', { headers, data: {} })
      : await request.post('/api/new_address', { headers: a.headers, data: { domain: 'test.example.com' } });
    if (res.ok()) created.push((await res.json()).address_id);
    return res.status();
  };
  const bind = () => request.post('/user_api/bind_address', {
    headers: { ...headers, Authorization: `Bearer ${extra.jwt}` }, data: {},
  });
  const health = (await (await request.get('/admin/domain_health')).json()).settings;
  try {
    const role = await request.post('/admin/user_roles', { data: { user_id: a.id, role_text: 'case-role' } });
    expect(role.ok()).toBeTruthy();
    expect(await create()).toBe(200);
    expect(await create()).toBe(400);
    expect(await create(false)).toBe(400);
    expect((await bind()).status()).toBe(400);
    const sent = await a.post('verify', { code: 'auth', state: await a.start() });
    expect(await create()).toBe(400);
    expect((await a.post('redeem', { code: sent.headers()['x-test-inbox-code'] })).status()).toBe(200);
    await a.advance(1_000_000);
    // No GitHub configuration on these requests. An established grant must still apply.
    const status = await request.get('/user_api/settings', { headers });
    expect(await status.json()).toMatchObject({ unlimited_addresses: true, user_role: { role: 'case-role' } });
    expect(await create(false)).toBe(200);
    expect((await bind()).status()).toBe(200);
    expect((await request.post('/admin/domain_health/settings', { data: { ...health, createPerDay: 1 } })).ok()).toBeTruthy();
    expect(await create()).toBe(200);
    expect(await create()).toBe(429);
  } finally {
    await request.post('/admin/domain_health/settings', { data: health });
    await request.post('/admin/domain_health/reset_ip', { data: { ip: headers['cf-connecting-ip'] } });
    for (const id of created) await request.delete(`/admin/delete_address/${id}`);
    await deleteAddress(request, extra.jwt);
    await a.remove();
    await restore();
  }
});
