import type { Context } from 'hono';
import { getDomains, getJsonSetting, isDomainOrSubdomain, normalizeDomains } from './utils';
import { lookupMx, nextCheck, type DomainCheck } from './utils/mx';

type AppContext = Context<HonoCustomType>;
export const HEALTH_SETTINGS = 'domain_health_settings';
const HEALTH_CHECKS = 'domain_health_checks';
const BATCH_SIZE = 20;

export const defaults = {
    scheduled: false,
    autoPause: false,
    pausedDomains: [] as string[],
    telegramChatId: '',
    createPerMinute: 0,
    createPerDay: 0,
    receivePerMinute: 0,
    storageMiB: 0,
};

export type HealthSettings = typeof defaults;

export function validateSettings(c: AppContext, input: HealthSettings): HealthSettings | null {
    if (!input || typeof input.scheduled !== 'boolean' || typeof input.autoPause !== 'boolean'
        || !Array.isArray(input.pausedDomains)
        || input.pausedDomains.some(domain => typeof domain !== 'string' || !domain.trim())
        || typeof input.telegramChatId !== 'string') return null;
    const domains = getDomains(c);
    const pausedDomains = [...new Set(normalizeDomains(input.pausedDomains))];
    if (pausedDomains.some(domain => !domains.includes(domain))) return null;
    const telegramChatId = input.telegramChatId.trim();
    if (telegramChatId && (!c.env.TELEGRAM_BOT_TOKEN || !/^-?[1-9]\d{0,15}$/.test(telegramChatId))) return null;
    const { scheduled, autoPause, createPerMinute, createPerDay, receivePerMinute, storageMiB } = input;
    if ([createPerMinute, createPerDay, receivePerMinute, storageMiB].some(
        limit => !Number.isInteger(limit) || limit < 0 || limit > 1000000
    )) return null;
    return { scheduled, autoPause, pausedDomains, telegramChatId, createPerMinute, createPerDay, receivePerMinute, storageMiB };
}

export async function getHealthSettings(c: AppContext): Promise<HealthSettings> {
    const settings = await getJsonSetting<HealthSettings>(c, HEALTH_SETTINGS);
    return { ...defaults, ...settings };
}

export async function getChecks(c: AppContext): Promise<DomainCheck[]> {
    return await getJsonSetting<DomainCheck[]>(c, HEALTH_CHECKS) ?? [];
}

export function pausedDomains(c: AppContext, config: HealthSettings, checks: DomainCheck[]): string[] {
    const paused = new Set(config.pausedDomains);
    if (config.autoPause) {
        for (const check of checks) {
            if (check.unhealthy) paused.add(check.domain);
        }
    }
    return getDomains(c).filter(domain => paused.has(domain));
}

export async function getPausedDomains(c: AppContext, config?: HealthSettings): Promise<string[]> {
    const settings = config ?? await getHealthSettings(c);
    return pausedDomains(c, settings, settings.autoPause ? await getChecks(c) : []);
}

export const isPaused = (domain: string, paused: string[]) =>
    paused.some(base => isDomainOrSubdomain(domain, base));

export async function checkDomains(c: AppContext, settings: HealthSettings) {
    const old = await c.env.DB.prepare('SELECT value FROM settings WHERE key = ?')
        .bind(HEALTH_CHECKS).first<string>('value');
    const previous: DomainCheck[] = old ? JSON.parse(old) : [];
    const checks = new Map(previous.map(item => [item.domain, item]));
    const domains = [...new Set(getDomains(c))];
    const batch = domains.sort((a, b) =>
        (checks.get(a)?.checkedAt ?? 0) - (checks.get(b)?.checkedAt ?? 0)
    ).slice(0, BATCH_SIZE);
    const changes: string[] = [];
    for (let i = 0; i < batch.length; i += 4) {
        await Promise.all(batch.slice(i, i + 4).map(async domain => {
            const prior = checks.get(domain);
            const check = nextCheck(domain, await lookupMx(domain), prior);
            checks.set(domain, check);
            if (check.unhealthy !== !!prior?.unhealthy) {
                changes.push(`${domain} — ${check.unhealthy ? check.status : 'MX recovered'}`);
            }
        }));
    }

    // Only the first overlapping probe may advance the failure count and alert.
    const snapshot = domains.map(domain => checks.get(domain)).filter(Boolean);
    const result = await c.env.DB.prepare(
        `INSERT INTO settings (key, value) VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
         WHERE settings.value IS ?`
    ).bind(HEALTH_CHECKS, JSON.stringify(snapshot), old).run();
    if (!result.meta.changes) return { checked: 0, alertFailed: false };
    let alertFailed = false;
    if (changes.length && settings.telegramChatId && c.env.TELEGRAM_BOT_TOKEN) {
        try {
            const { Telegram } = await import('telegraf');
            const bot = new Telegram(c.env.TELEGRAM_BOT_TOKEN);
            await bot.sendMessage(settings.telegramChatId, ['ShotMail · MX', ...changes].join('\n').slice(0, 4096));
        } catch {
            console.error('Domain health Telegram alert failed');
            alertFailed = true;
        }
    }
    return { checked: batch.length, alertFailed };
}
