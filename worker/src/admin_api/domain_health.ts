import type { Context } from 'hono';
import { getDomains, saveSetting } from '../utils';
import {
    checkDomains, getChecks, getHealthSettings, HEALTH_SETTINGS, type HealthSettings,
    isPaused, pausedDomains, validateSettings,
} from '../domain_health';
import { getLimitStats, normalizeClientIp, resetCreationLimits } from '../abuse_limits';

type AppContext = Context<HonoCustomType>;

export default {
    get: async (c: AppContext) => {
        const settings = await getHealthSettings(c);
        const domains = [...new Set(getDomains(c))];
        settings.pausedDomains = settings.pausedDomains.filter(domain => domains.includes(domain));
        const checks = await getChecks(c);
        const paused = pausedDomains(c, settings, checks);
        const { results } = await c.env.DB.prepare(
            `SELECT lower(substr(address, instr(address, '@') + 1)) AS domain,
                    count(*) AS received, max(created_at) AS latest
             FROM raw_mails WHERE created_at >= datetime('now', '-1 day') GROUP BY domain`
        ).all<{ domain: string; received: number; latest: string }>();
        const activity = new Map(results.map(row => [row.domain, row]));
        return c.json({
            settings,
            telegramConfigured: !!c.env.TELEGRAM_BOT_TOKEN,
            overLimit: await getLimitStats(c, settings),
            domains: domains.map(domain => ({
                domain,
                paused: isPaused(domain, paused),
                check: checks.find(check => check.domain === domain) ?? null,
                received: activity.get(domain)?.received ?? 0,
                latest: activity.get(domain)?.latest ?? null,
            })),
        });
    },
    save: async (c: AppContext) => {
        const input = await c.req.json<HealthSettings>();
        const settings = validateSettings(c, input);
        if (!settings) return c.text('Invalid domain health settings', 400);
        await saveSetting(c, HEALTH_SETTINGS, JSON.stringify(settings));
        return c.json({ success: true });
    },
    check: async (c: AppContext) => c.json(await checkDomains(c, await getHealthSettings(c))),
    reset: async (c: AppContext) => {
        const body = await c.req.json<{ ip?: string }>();
        const ip = typeof body?.ip === 'string' && normalizeClientIp(body.ip);
        if (!ip) {
            return c.text('Invalid IP address', 400);
        }
        await resetCreationLimits(c, ip);
        return c.json({ success: true });
    },
}
