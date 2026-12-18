import type { Context } from 'hono';
import { convertIPv4ToBinary, convertIPv6ToBinary } from 'hono/utils/ipaddr';
import { getHealthSettings, type HealthSettings } from './domain_health';
import { hashPassword } from './utils';
import i18n from './i18n';

type AppContext = Context<HonoCustomType>;
const windows = { createPerMinute: 60, createPerDay: 86400, receivePerMinute: 60 };
type Counter = keyof typeof windows;
const counters = Object.keys(windows) as Counter[];

function bucket(counter: Counter, now: number) {
    const seconds = windows[counter];
    const prefix = `mail-quota:${counter}:`;
    const start = Math.floor(now / (seconds * 1000)) * seconds;
    return { prefix, key: `${prefix}${start}:`, retryAfter: start + seconds - Math.floor(now / 1000) };
}

// One atomic increment per window. Hash identifiers with a server secret so
// inspecting the counter keys doesn't reveal addresses or client IPs.
async function consume(c: AppContext, key: string, id: string, limit: number) {
    const used = await c.env.DB.prepare(
        `INSERT INTO settings (key, value) VALUES (?, '1')
         ON CONFLICT(key) DO UPDATE SET value = CAST(value AS INTEGER) + 1, updated_at = datetime('now')
         WHERE CAST(value AS INTEGER) <= ?
         RETURNING CAST(value AS INTEGER) AS used`
    ).bind(key + id, limit).first<number>('used');
    return used !== null && used <= limit;
}

const identifier = (c: AppContext, value: string) =>
    hashPassword(JSON.stringify([c.env.JWT_SECRET, 'mail-quota', value.trim().toLowerCase()]));

// Normalize equivalent IPv6 spellings before counting or clearing a bucket.
export function normalizeClientIp(value?: string): string | null {
    const ip = value?.trim();
    if (!ip || !/^[\da-f:.]{2,45}$/i.test(ip)) return null;
    try {
        return ip.includes(':') ? 'v6:' + convertIPv6ToBinary(ip) : 'v4:' + convertIPv4ToBinary(ip);
    } catch {
        return null;
    }
}

export async function checkCreationLimits(c: AppContext) {
    const settings = await getHealthSettings(c);
    c.set('healthSettings', settings);
    if (!settings.createPerMinute && !settings.createPerDay) return;
    const ip = normalizeClientIp(c.req.header('cf-connecting-ip'));
    const msgs = i18n.getMessagesbyContext(c);
    if (!ip) return c.text(msgs.MissingClientIpMsg, 403);
    const id = await identifier(c, ip);
    const now = Date.now();
    for (const counter of ['createPerMinute', 'createPerDay'] as const) {
        const { key, retryAfter } = bucket(counter, now);
        if (settings[counter] && !await consume(c, key, id, settings[counter])) {
            c.header('Retry-After', String(retryAfter));
            return c.text(msgs.CreationLimitMsg, 429);
        }
    }
}

export async function allowDelivery(c: AppContext, address: string, limit: number) {
    if (!limit) return true;
    const { key } = bucket('receivePerMinute', Date.now());
    return consume(c, key, await identifier(c, address), limit);
}

export async function resetCreationLimits(c: AppContext, ip: string) {
    const id = await identifier(c, ip);
    const now = Date.now();
    await c.env.DB.prepare('DELETE FROM settings WHERE key IN (?, ?)')
        .bind(bucket('createPerMinute', now).key + id, bucket('createPerDay', now).key + id).run();
}

export async function getLimitStats(c: AppContext, settings: HealthSettings) {
    const now = Date.now();
    const totals = await Promise.all(counters.map(async counter => {
        const { key } = bucket(counter, now);
        if (!settings[counter]) return [counter, 0];
        const count = await c.env.DB.prepare(
            `SELECT COUNT(*) AS count FROM settings WHERE key GLOB ? AND CAST(value AS INTEGER) > ?`
        ).bind(key + '*', settings[counter]).first<number>('count');
        return [counter, count];
    }));
    return Object.fromEntries(totals);
}

export async function cleanLimitCounters(env: Bindings) {
    const now = Date.now();
    await env.DB.batch(counters.map(counter => {
        const { prefix, key } = bucket(counter, now);
        return env.DB.prepare('DELETE FROM settings WHERE key >= ? AND key < ?').bind(prefix, key);
    }));
}
