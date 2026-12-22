import type { Context } from 'hono';
import { normalizeClientIp } from './abuse_limits';
import i18n from './i18n';
import { hashPassword } from './utils';

type AppContext = Context<HonoCustomType>;
export const guardDefaults = {
    enabled: false,
    windowMinutes: 10,
    maxRequests: 20,
    blockMinutes: 60,
};
export type CreationGuard = typeof guardDefaults;

export function validGuard(input: CreationGuard) {
    const inRange = (n: number, max: number) => Number.isInteger(n) && n >= 1 && n <= max;
    return input && typeof input.enabled === 'boolean'
        && inRange(input.windowMinutes, 1440)
        && inRange(input.maxRequests, 500)
        && inRange(input.blockMinutes, 43200);
}

const prefix = 'creation-guard:';
type Source = 'ip' | 'telegram';

// One atomic upsert per source. Keep a bounded sliding window of timestamps under
// a keyed digest. Only a triggered block stores the label visible to admins.
// A blocked retry cannot extend the deadline or write another row.
async function record(c: AppContext, config: CreationGuard, source: Source, label: string, identity: string) {
    const digest = await hashPassword(JSON.stringify([c.env.JWT_SECRET, prefix, source, identity]));
    const key = prefix + digest;
    const now = Math.floor(Date.now() / 1000);
    const window = config.windowMinutes * 60;
    const expires = now + config.blockMinutes * 60;
    const result = await c.env.DB.prepare(
        `INSERT INTO settings (key, value)
         VALUES (?1, json_object('hits', json_array(?2), 'expires', ?3))
         ON CONFLICT(key) DO UPDATE SET updated_at = datetime('now'), value = (
             SELECT CASE WHEN count(*) >= ?4 THEN
                 json_object('source', ?5, 'label', ?6, 'attempts', count(*) + 1,
                             'started', ?2, 'expires', ?7)
             ELSE json_object('hits', json_insert(json_group_array(hit.value), '$[#]', ?2),
                              'expires', ?3) END
             FROM json_each(settings.value, '$.hits') hit WHERE hit.value > ?8
         )
         WHERE json_extract(settings.value, '$.source') IS NULL
            OR json_extract(settings.value, '$.expires') <= ?2
         RETURNING json_extract(value, '$.source') AS blocked`
    ).bind(key, now, now + window, config.maxRequests, source, label, expires, now - window)
        .first<{ blocked: Source | null }>();
    if (result) return result.blocked ? expires - now : 0;
    // No update means the source was blocked. It may have been unblocked
    // by an administrator since the upsert. Never admit an uncounted request.
    const until = await c.env.DB.prepare(
        "SELECT json_extract(value, '$.expires') AS expires FROM settings WHERE key = ? AND json_extract(value, '$.source') IS NOT NULL"
    ).bind(key).first<number>('expires');
    return Math.max(1, (until ?? now) - now);
}

export async function checkWebCreation(c: AppContext, config = c.get('creationGuard')) {
    if (!config?.enabled) return;
    const label = c.req.header('cf-connecting-ip')?.trim();
    const ip = normalizeClientIp(label);
    const msgs = i18n.getMessagesbyContext(c);
    if (!label || !ip) return c.text(msgs.MissingClientIpMsg, 403);
    const retry = await record(c, config, 'ip', label, ip);
    if (retry) {
        c.header('Retry-After', String(retry));
        return c.text(msgs.CreationBlockedMsg, 429);
    }
}

export async function checkTelegramCreation(c: AppContext, config: CreationGuard | undefined, userId: string) {
    if (!config?.enabled) return 0;
    return record(c, config, 'telegram', userId, userId);
}

export function clearCreationGuard(env: Bindings) {
    return env.DB.prepare('DELETE FROM settings WHERE key GLOB ?').bind(prefix + '*');
}

export async function listCreationBlocks(c: AppContext) {
    // Sensitive search text travels in a POST body, not in the request URL.
    const input = c.req.method === 'POST'
        ? await c.req.json<{ source?: string; query?: string; offset?: number }>()
        : { source: c.req.query('source'), query: '', offset: Number(c.req.query('offset') ?? 0) };
    if (!input || typeof input !== 'object' || Array.isArray(input)) return c.text('Invalid block filters', 400);
    const { source = 'all', query = '', offset = 0 } = input;
    if (!Number.isSafeInteger(offset) || offset < 0 || !['all', 'ip', 'telegram'].includes(source)
        || typeof query !== 'string' || query.length > 64) {
        return c.text('Invalid block filters', 400);
    }
    const now = Math.floor(Date.now() / 1000);
    const { results } = await c.env.DB.prepare(
        `WITH matches AS (
         SELECT substr(key, ?1) AS id, value FROM settings
         WHERE key GLOB ?2 AND json_extract(value, '$.source') IS NOT NULL
           AND json_extract(value, '$.expires') > ?3
           AND (?4 = 'all' OR json_extract(value, '$.source') = ?4)
           AND (?5 = '' OR instr(lower(json_extract(value, '$.label')), ?5) > 0)
        ), page AS (
         SELECT id, value FROM matches
         ORDER BY json_extract(value, '$.started') DESC, id LIMIT 20 OFFSET ?6
        )
        SELECT page.id, page.value, counts.total
        FROM (SELECT count(*) AS total FROM matches) counts LEFT JOIN page ON true
        ORDER BY json_extract(value, '$.started') DESC, id`
    ).bind(prefix.length + 1, prefix + '*', now, source, query.trim().toLowerCase(), offset)
        .all<{ id: string | null; value: string | null; total: number }>();
    const total = results[0]?.total ?? 0;
    c.header('Cache-Control', 'no-store');
    return c.json({
        results: results.flatMap(row => row.value ? [{ id: row.id, ...JSON.parse(row.value) }] : []),
        serverTime: now,
        total,
        hasMore: offset + results.length < total,
    });
}

export async function unblockCreation(c: AppContext) {
    const body = await c.req.json<{ id: string; started: number }>();
    const { id, started } = body ?? {};
    if (typeof id !== 'string' || !/^[0-9a-f]{64}$/.test(id) || !Number.isSafeInteger(started)) {
        return c.text('Invalid block', 400);
    }
    const { meta } = await c.env.DB.prepare(
        "DELETE FROM settings WHERE key = ? AND json_extract(value, '$.started') = ?"
    ).bind(prefix + id, started).run();
    return c.json({ removed: meta.changes > 0 });
}

export function cleanupCreationGuard(env: Bindings) {
    return env.DB.prepare(
        "DELETE FROM settings WHERE key GLOB ? AND json_extract(value, '$.expires') <= ?"
    ).bind(prefix + '*', Math.floor(Date.now() / 1000)).run();
}
