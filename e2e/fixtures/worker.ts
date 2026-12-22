import { AsyncLocalStorage } from 'node:async_hooks';
import { githubFixture, githubFetch } from './star-reward';
import { Hono } from 'hono';
import worker from '../../worker/src/worker';
import { CONSTANTS } from '../../worker/src/constants';
import mailApi, { telegramRecording } from './mail-api';

// Fixture DNS checks must never query the public resolver.
const mxMock = new AsyncLocalStorage<string>();
const realFetch = globalThis.fetch;
globalThis.fetch = (input, init) => {
  if (githubFixture.getStore()) return githubFetch(input, init);
  if (!(input instanceof URL) || input.hostname !== 'cloudflare-dns.com') return realFetch(input, init);
  const mode = mxMock.getStore();
  if (!mode || input.searchParams.get('type') !== 'MX') return Promise.reject(new Error('Unexpected DNS lookup'));
  if (input.searchParams.get('name') === 'test.example.com') {
    if (mode === 'missing') return Promise.resolve(Response.json({ Status: 0 }));
    if (mode === 'offline') return Promise.reject(new Error('Simulated DNS outage'));
  }
  return Promise.resolve(Response.json({ Status: 0, Answer: [{ type: 15, data: '10 mx.example.com.' }] }));
};

const testApi = new Hono<HonoCustomType>();
testApi.post('/health_cron', async c => {
  const key = 'mail-quota:createPerDay:1000000000:expired';
  await c.env.DB.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, '1')").bind(key).run();
  const calls: { method: string; payload: unknown }[] = [];
  await mxMock.run('missing', () => telegramRecording.run({ calls }, () =>
    worker.scheduled({ cron: '*/15 * * * *' } as ScheduledEvent, c.env, c.executionCtx)));
  const expired = await c.env.DB.prepare('SELECT value FROM settings WHERE key = ?').bind(key).first();
  return c.json({ cleaned: !expired, alerts: calls.length });
});
testApi.post('/reset_domain_health', async c => {
  await c.env.DB.prepare(
    "DELETE FROM settings WHERE key IN ('domain_health_checks', 'domain_health_settings') OR key GLOB 'mail-quota:*'"
  ).run();
  return c.json({ success: true });
});
testApi.post('/age_creation_guard', async c => {
  await c.env.DB.prepare(
    `UPDATE settings SET value = CASE WHEN json_extract(value, '$.source') IS NULL
       THEN json_set(value, '$.hits[0]', 1)
       ELSE json_set(value, '$.expires', 1) END
     WHERE key GLOB 'creation-guard:*'`
  ).run();
  return c.json({ success: true });
});
testApi.post('/star_clock', async c => {
  const { userId, seconds } = await c.req.json<{ userId: number; seconds: number }>();
  await c.env.DB.prepare(
    `UPDATE star_rewards SET next_send_at = next_send_at - ?, code_until = code_until - ?,
       state_until = state_until - ? WHERE user_id = ?`
  ).bind(seconds, seconds, seconds, userId).run();
  return c.json({ success: true });
});
testApi.post('/seed_mail', c => mailApi.seedMail(c.req.raw, c.env));
testApi.post('/receive_mail', c => mailApi.receiveMail(c.req.raw, c.env, c.executionCtx as ExecutionContext));
testApi.post('/expire_redeem_code', async c => {
  const { code } = await c.req.json<{ code: string }>();
  const { meta } = await c.env.DB.prepare("UPDATE redeem_codes SET expires_at = '2020-01-01T00:00:00.000Z' WHERE code = ?")
    .bind(code).run();
  return c.json({ updated: meta.changes });
});
testApi.get('/telegram_binding', async c => {
  const userId = c.req.query('userId');
  if (userId) return c.json(await c.env.KV.get(`${CONSTANTS.TG_KV_PREFIX}:${userId}`, 'json'));
  const address = c.req.query('address');
  if (!address) return c.text('address is required', 400);
  return c.json(await c.env.KV.get(`${CONSTANTS.TG_KV_PREFIX}:${address}`));
});
testApi.post('/telegram_binding', async c => {
  const { userId, address, jwt } = await c.req.json<{ userId: number; address: string; jwt: string }>();
  await c.env.KV.put(`${CONSTANTS.TG_KV_PREFIX}:${userId}`, JSON.stringify([jwt]));
  await c.env.KV.put(`${CONSTANTS.TG_KV_PREFIX}:${address}`, String(userId));
  return c.json({ success: true });
});

const app = new Hono<HonoCustomType>();
app.route('/__test', testApi);
app.all('*', async c => {
  const passwordMode = c.req.header('x-test-address-password-mode');
  const expiryMode = c.req.header('x-test-address-expiry-mode');
  const env = {
    ...c.env,
    ...(passwordMode ? {
      ADDRESS_PASSWORD_LOGIN_ONLY: true,
      ENABLE_ADDRESS_PASSWORD: passwordMode === 'password-only',
    } : {}),
    ...(expiryMode !== undefined ? {
      ENABLE_ADDRESS_EXPIRY: expiryMode === 'enabled',
    } : {}),
  };
  const batchFailure = c.req.header('x-test-fail-db-batch');
  const kvFailure = c.req.header('x-test-fail-kv');
  const DB = batchFailure ? {
    prepare: c.env.DB.prepare.bind(c.env.DB),
    batch: async () => {
      if (batchFailure === 'throw') throw new Error('Injected database batch failure');
      return [{ success: false }];
    },
  } as D1Database : c.env.DB;
  const KV = kvFailure ? new Proxy(c.env.KV, {
    get(target, property) {
      const value = Reflect.get(target, property);
      if (typeof value !== 'function') return value;
      return async (...args: unknown[]) => {
        if (property === kvFailure) throw new Error('Injected KV failure');
        const result = await value.apply(target, args);
        if (property === 'delete' && kvFailure === 'delete-after') throw new Error('Injected KV response failure');
        return result;
      };
    },
  }) : c.env.KV;
  const sitePasswords = c.req.header('x-test-site-passwords');
  const bindings = {
    ...env, DB, KV,
    ...(c.req.header('x-test-enforce-admin') ? { DISABLE_ADMIN_PASSWORD_CHECK: false } : {}),
    ...(sitePasswords !== undefined ? { PASSWORDS: JSON.parse(sitePasswords) } : {}),
  };
  const githubId = Number(c.req.header('x-test-star-id'));
  if (githubId) {
    const mode = c.req.header('x-test-star-mode') || 'starred';
    const calls: string[] = [];
    let mail: { to: string[]; text: string } | undefined;
    const response = await githubFixture.run({ id: githubId, mode, calls }, () => worker.fetch(c.req.raw, {
      ...bindings,
      ENABLE_STAR_REWARD: true,
      DISABLE_ANONYMOUS_USER_CREATE_EMAIL: true,
      STAR_GITHUB_CLIENT_ID: 'fixture-client',
      STAR_GITHUB_CLIENT_SECRET: 'fixture-only',
      STAR_GITHUB_REDIRECT_URI: `${c.req.header('x-test-star-origin') || 'http://127.0.0.1:5182'}/redeem`,
      SMTP_CONFIG: undefined,
      SEND_MAIL: { send: async (value: { to: string[]; text: string }) => {
        mail = value;
        if (mode === 'bounce') throw new Error('Simulated delivery error');
      } },
    } as Bindings, c.executionCtx));
    response.headers.set('x-test-github-calls', String(calls.length));
    if (mail) {
      response.headers.set('x-test-recipient', mail.to[0]);
      response.headers.set('x-test-inbox-code', mail.text.match(/SM-[0-9A-F]{32}/)?.[0] ?? '');
    }
    return response;
  }
  const mx = c.req.header('x-test-mx');
  if (mx && c.req.path === '/admin/domain_health/check') {
    const calls: { method: string; payload: unknown }[] = [];
    const response = await mxMock.run(mx, () => telegramRecording.run(
      { calls, failMethod: c.req.header('x-test-alert-failure') },
      () => worker.fetch(c.req.raw, bindings, c.executionCtx)));
    response.headers.set('x-test-alert-count', String(calls.length));
    return response;
  }
  const newsMock = c.req.header('x-test-news-mock');
  if (newsMock) {
    const calls: { method: string; payload: unknown }[] = [];
    const response = await telegramRecording.run({ calls, failMethod: newsMock }, () =>
      worker.fetch(c.req.raw, { ...bindings, TELEGRAM_NEWS_BOT_TOKEN: 'e2e-news-mock' }, c.executionCtx));
    response.headers.set('x-test-news-calls', JSON.stringify(calls.map(({ method, payload }) =>
      [method, (payload as { chat_id?: number })?.chat_id])));
    return response;
  }
  if (!c.req.header('x-test-await-background')) return worker.fetch(c.req.raw, bindings, c.executionCtx);

  const tasks: Promise<unknown>[] = [];
  const response = await worker.fetch(c.req.raw, bindings, {
    waitUntil(task) {
      tasks.push(task);
      c.executionCtx.waitUntil(task);
    },
    passThroughOnException: () => c.executionCtx.passThroughOnException(),
    props: c.executionCtx.props,
    exports: c.executionCtx.exports,
  });
  await Promise.all(tasks);
  return response;
});

export default { ...worker, fetch: app.fetch };
