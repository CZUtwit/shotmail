import { Context } from 'hono';
import { checkDomains, getHealthSettings } from './domain_health';
import { cleanupCreationGuard } from './creation_guard';
import { cleanLimitCounters } from './abuse_limits';
import { cleanup } from './common'
import { CONSTANTS } from './constants'
import { getBooleanValue, getJsonSetting } from './utils';
import { CleanupSettings } from './models';
import { executeCustomSqlCleanup } from './admin_api/cleanup_api';
import { Telegram } from 'telegraf';
import { sweepExpiredVerifications } from './telegram_api/verify';

export async function scheduled(event: ScheduledEvent, env: Bindings, ctx: any) {
    console.log("Scheduled event: ", event);
    if (getBooleanValue(env.ENABLE_ADDRESS_EXPIRY)) {
        try {
            await cleanup(
                { env: env, } as Context<HonoCustomType>,
                "expiredAddress",
                0
            );
        } catch (error) {
            const message = (error as Error).message;
            if (!message || !message.includes("expires_at")) {
                console.error("Cleanup [expiredAddress] failed:", error);
            }
        }
    }
    if (env.TELEGRAM_BOT_TOKEN && env.KV) {
        try {
            await sweepExpiredVerifications(
                { env: env, } as Context<HonoCustomType>,
                new Telegram(env.TELEGRAM_BOT_TOKEN)
            );
        } catch (error) {
            console.error("Verify sweep failed:", error);
        }
    }
    try {
        await Promise.all([cleanLimitCounters(env), cleanupCreationGuard(env)]);
    } catch (error) {
        console.error('Quota cleanup failed', error);
    }
    try {
        const context = { env } as Context<HonoCustomType>;
        const settings = await getHealthSettings(context);
        if (settings.scheduled) await checkDomains(context, settings);
    } catch (error) {
        console.error('Domain health check failed', error);
    }
    const autoCleanupSetting = await getJsonSetting<CleanupSettings>(
        { env: env, } as Context<HonoCustomType>,
        CONSTANTS.AUTO_CLEANUP_KEY
    );
    if (!autoCleanupSetting) {
        console.log("No auto cleanup settings found, skipping cleanup.");
        return;
    }
    console.log("autoCleanupSetting:", JSON.stringify(autoCleanupSetting));
    if (autoCleanupSetting.enableMailsAutoCleanup) {
        try {
            await cleanup(
                { env: env, } as Context<HonoCustomType>,
                "mails",
                autoCleanupSetting.cleanMailsDays
            );
        } catch (error) {
            console.error("Cleanup [mails] failed:", error);
        }
    }
    if (autoCleanupSetting.enableUnknowMailsAutoCleanup) {
        try {
            await cleanup(
                { env: env, } as Context<HonoCustomType>,
                "mails_unknow",
                autoCleanupSetting.cleanUnknowMailsDays
            );
        } catch (error) {
            console.error("Cleanup [mails_unknow] failed:", error);
        }
    }
    if (autoCleanupSetting.enableSendBoxAutoCleanup) {
        try {
            await cleanup(
                { env: env, } as Context<HonoCustomType>,
                "sendbox",
                autoCleanupSetting.cleanSendBoxDays
            );
        } catch (error) {
            console.error("Cleanup [sendbox] failed:", error);
        }
    }
    if (autoCleanupSetting.enableInactiveAddressAutoCleanup) {
        try {
            await cleanup(
                { env: env, } as Context<HonoCustomType>,
                "inactiveAddress",
                autoCleanupSetting.cleanInactiveAddressDays
            );
        } catch (error) {
            console.error("Cleanup [inactiveAddress] failed:", error);
        }
    }
    if (autoCleanupSetting.enableAddressAutoCleanup) {
        try {
            await cleanup(
                { env: env, } as Context<HonoCustomType>,
                "addressCreated",
                autoCleanupSetting.cleanAddressDays
            );
        } catch (error) {
            console.error("Cleanup [addressCreated] failed:", error);
        }
    }
    if (autoCleanupSetting.enableUnboundAddressAutoCleanup) {
        try {
            await cleanup(
                { env: env, } as Context<HonoCustomType>,
                "unboundAddress",
                autoCleanupSetting.cleanUnboundAddressDays
            );
        } catch (error) {
            console.error("Cleanup [unboundAddress] failed:", error);
        }
    }
    if (autoCleanupSetting.enableEmptyAddressAutoCleanup) {
        try {
            await cleanup(
                { env: env, } as Context<HonoCustomType>,
                "emptyAddress",
                autoCleanupSetting.cleanEmptyAddressDays
            );
        } catch (error) {
            console.error("Cleanup [emptyAddress] failed:", error);
        }
    }
    // Execute custom SQL cleanup tasks
    if (autoCleanupSetting.customSqlCleanupList && autoCleanupSetting.customSqlCleanupList.length > 0) {
        for (const customSql of autoCleanupSetting.customSqlCleanupList) {
            if (customSql.enabled && customSql.sql) {
                try {
                    const result = await executeCustomSqlCleanup(
                        { env: env, } as Context<HonoCustomType>,
                        customSql
                    );
                    if (!result.success) {
                        console.error(`Custom SQL cleanup [${customSql.name}] failed: ${result.error}`);
                    }
                } catch (error) {
                    console.error(`Custom SQL cleanup [${customSql.name}] failed:`, error);
                }
            }
        }
    }
}
