import { Hono } from 'hono';
import type { Context } from 'hono';
import { CONSTANTS } from '../constants';
import type { UserSettings } from '../models';
import { getJsonSetting, hashPassword, hasUnlimitedAddresses } from '../utils';
import { sendMail } from '../mails_api/send_mail_api';
import { authorizationUrl, repository, starConfig, verifyStar } from './github_star';

const api = new Hono<HonoCustomType>();
const random = () => crypto.randomUUID().replace(/-/g, '');
const codeDigest = (id: number, code: string) => hashPassword(`star-reward/${id}/${code}`);

async function sender(c: Context<HonoCustomType>) {
    const settings = await getJsonSetting<UserSettings>(c, CONSTANTS.USER_SETTINGS_KEY);
    return settings?.verifyMailSender?.trim();
}

// Authentication is provided by the /user_api/* middleware. A mailbox JWT is insufficient.
api.use('*', async (c, next) => {
    c.header('Cache-Control', 'no-store');
    if (!starConfig(c.env)) return c.json({ error: 'disabled' }, 403);
    const { user_id, user_email } = c.get('userPayload');
    if (!Number.isSafeInteger(user_id) || !user_email) return c.json({ error: 'login' }, 401);
    const email = await c.env.DB.prepare('SELECT user_email FROM users WHERE id = ?')
        .bind(user_id).first<string>('user_email');
    if (!email || email !== user_email) return c.json({ error: 'login' }, 401);
    if (email.length > 254 || !/^[^\s@<>,;:"\\]+@[^\s@<>,;:"\\]+$/.test(email)) {
        return c.json({ error: 'email' }, 400);
    }
    await next();
});

api.post('/start', async c => {
    const { user_id } = c.get('userPayload');
    const config = starConfig(c.env)!;
    if (!await sender(c)) return c.json({ error: 'sender' }, 503);
    const state = random();
    const { meta } = await c.env.DB.prepare(
        `INSERT INTO star_rewards(user_id, state_hash, state_until) VALUES (?, ?, unixepoch() + 600)
         ON CONFLICT(user_id) DO UPDATE SET state_hash = excluded.state_hash, state_until = excluded.state_until
         WHERE redeemed_at IS NULL AND next_send_at <= unixepoch()`
    ).bind(user_id, await hashPassword(state)).run();
    if (!meta.changes) {
        if (await hasUnlimitedAddresses(c, user_id)) return c.json({ error: 'activated' }, 409);
        return c.json({ error: 'cooldown' }, 429);
    }
    return c.json({ url: await authorizationUrl(config, state) });
});

api.post('/verify', async c => {
    const { user_id, user_email } = c.get('userPayload');
    const input = await c.req.json<{ code?: string, state?: string }>();
    if (typeof input?.state !== 'string' || !/^[a-f0-9]{32}$/.test(input.state)
        || typeof input.code !== 'string' || !input.code || input.code.length > 512) {
        return c.json({ error: 'state' }, 400);
    }
    const from = await sender(c);
    if (!from) return c.json({ error: 'sender' }, 503);
    const consumed = await c.env.DB.prepare(
        `UPDATE star_rewards SET state_hash = NULL, state_until = NULL
         WHERE user_id = ? AND state_hash = ? AND state_until > unixepoch() AND redeemed_at IS NULL`
    ).bind(user_id, await hashPassword(input.state)).run();
    if (!consumed.meta.changes) return c.json({ error: 'state' }, 400);

    let githubId: number | null;
    try {
        githubId = await verifyStar(starConfig(c.env)!, input.code, input.state);
    } catch {
        return c.json({ error: 'github' }, 502);
    }
    if (!githubId) return c.json({ error: 'notStarred' }, 403);

    const code = `SM-${random().toUpperCase()}`;
    const digest = await codeDigest(user_id, code);
    // The unique GitHub ID reserves a single account. Release only expired, unused reservations.
    const [, claim] = await c.env.DB.batch([
        c.env.DB.prepare(
            `UPDATE star_rewards SET github_id = NULL, code_hash = NULL, sent_at = NULL
             WHERE github_id = ? AND redeemed_at IS NULL AND code_until <= unixepoch()`
        ).bind(githubId),
        c.env.DB.prepare(
            `UPDATE OR IGNORE star_rewards SET github_id = ?, code_hash = ?, sent_at = NULL,
                 code_until = unixepoch() + 900, next_send_at = unixepoch() + 60
             WHERE user_id = ? AND redeemed_at IS NULL AND next_send_at <= unixepoch()
                 AND (github_id IS NULL OR github_id = ? OR code_until <= unixepoch())`
        ).bind(githubId, digest, user_id, githubId),
    ]);
    if (!claim.meta.changes) return c.json({ error: 'claimed' }, 409);

    const zh = (c.get('lang') || c.env.DEFAULT_LANG) === 'zh';
    try {
        await sendMail(c, from, {
            from_name: 'ShotMail', to_mail: user_email, to_name: '', is_html: false,
            subject: zh ? '闪邮箱 · 邮箱数量解限兑换码' : 'ShotMail · Unlimited addresses code',
            content: zh
                ? `你已通过 ${repository} 的 Star 验证。请在闪邮箱兑换页输入以下兑换码：\n\n${code}\n\n15 分钟内有效，仅限本账号使用。兑换后永久解除邮箱数量上限，IP 防刷限速仍生效。如非本人操作，请忽略此邮件。`
                : `Your Star for ${repository} was verified. Enter this code on the ShotMail redemption page:\n\n${code}\n\nExpires in 15 minutes. Only this account can use it. Redemption permanently removes the address count limit. IP rate limits still apply. Ignore this message if you did not request it.`,
        }, { skipSendbox: true });
    } catch {
        await c.env.DB.prepare(
            `UPDATE star_rewards SET github_id = NULL, code_hash = NULL, code_until = NULL
             WHERE user_id = ? AND code_hash = ? AND sent_at IS NULL`
        ).bind(user_id, digest).run();
        return c.json({ error: 'delivery' }, 502);
    }
    const sent = await c.env.DB.prepare(
        'UPDATE star_rewards SET sent_at = unixepoch() WHERE user_id = ? AND code_hash = ?'
    ).bind(user_id, digest).run();
    if (!sent.meta.changes) return c.json({ error: 'superseded' }, 409);
    return c.json({ success: true, expiresIn: 900, retryAfter: 60 });
});

api.post('/redeem', async c => {
    const { user_id } = c.get('userPayload');
    const input = await c.req.json<{ code?: string }>();
    const code = typeof input?.code === 'string' ? input.code.trim().toUpperCase() : '';
    if (!/^SM-[A-F0-9]{32}$/.test(code)) return c.json({ error: 'invalid' }, 400);
    const { meta } = await c.env.DB.prepare(
        `UPDATE star_rewards SET redeemed_at = unixepoch(), code_hash = NULL, code_until = NULL,
             state_hash = NULL, state_until = NULL
         WHERE user_id = ? AND code_hash = ? AND sent_at IS NOT NULL
             AND code_until > unixepoch() AND redeemed_at IS NULL`
    ).bind(user_id, await codeDigest(user_id, code)).run();
    if (!meta.changes) return c.json({ error: 'invalid' }, 400);
    return c.json({ success: true, unlimited_addresses: true });
});

export default api;
