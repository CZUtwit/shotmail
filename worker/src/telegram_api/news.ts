import { Context } from "hono";
import { Telegram, Telegraf } from "telegraf";

import { CONSTANTS } from "../constants";
import i18n from "../i18n";
import { LocaleMessages } from "../i18n/type";
import { loadTelegramSettings, updateTelegramSettings } from "./settings";

export type NewsSubscriber = {
    userId: number;
    chatId: number;
    username: string;
    firstName: string;
    subscribedAt: number;
};

const NEWS_SUB_PREFIX = `${CONSTANTS.TG_KV_PREFIX}:news:sub:`;
const newsSubKey = (userId: number) => `${NEWS_SUB_PREFIX}${userId}`;

const getNewsMessages = (
    c: Context<HonoCustomType>,
    languageCode?: string
): LocaleMessages => {
    const lang = languageCode
        ? (languageCode.startsWith("zh") ? "zh" : "en")
        : (c.env.DEFAULT_LANG || "zh");
    return i18n.getMessages(lang);
};

export const isNewsSubscriber = async (
    c: Context<HonoCustomType>,
    userId: number
): Promise<boolean> => {
    return !!(await c.env.KV.get(newsSubKey(userId)));
};

export const listNewsSubscribers = async (
    c: Context<HonoCustomType>
): Promise<NewsSubscriber[]> => {
    const subscribers: NewsSubscriber[] = [];
    let cursor: string | undefined;
    do {
        const list = await c.env.KV.list({ prefix: NEWS_SUB_PREFIX, cursor, limit: 100 });
        for (const key of list.keys) {
            const sub = await c.env.KV.get<NewsSubscriber>(key.name, "json");
            if (sub && Number.isFinite(sub.userId) && Number.isFinite(sub.chatId)) {
                subscribers.push(sub);
            }
        }
        cursor = list.list_complete ? undefined : list.cursor;
    } while (cursor);
    return subscribers;
};

export const initNewsBotCommands = async (bot: Telegraf): Promise<void> => {
    await bot.telegram.setMyCommands([
        { command: "start", description: "订阅通告 | Subscribe" },
        { command: "stop", description: "退订 | Unsubscribe" },
        { command: "help", description: "帮助 | Help" },
    ]);
};

export function newNewsBot(c: Context<HonoCustomType>, token: string): Telegraf {
    const bot = new Telegraf(token);

    bot.on("my_chat_member", async (ctx) => {
        try {
            const update = ctx.update.my_chat_member;
            if (!update) return;
            const chat = update.chat;
            if (chat.type !== "group" && chat.type !== "supergroup") return;
            const status = update.new_chat_member.status;
            const settings = await loadTelegramSettings(c);
            if (status === "member" || status === "administrator" || status === "restricted") {
                if (settings.newsGroupChatId !== String(chat.id)) {
                    await updateTelegramSettings(c, { newsGroupChatId: String(chat.id) });
                }
                if (status === "administrator") {
                    const msgs = i18n.getMessages(c.env.DEFAULT_LANG || "zh");
                    await ctx.telegram.sendMessage(chat.id, msgs.TgNewsGroupReadyMsg);
                }
            } else if (
                (status === "left" || status === "kicked")
                && settings.newsGroupChatId === String(chat.id)
            ) {
                await updateTelegramSettings(c, { newsGroupChatId: "" });
            }
        } catch (error) {
            console.error(`News bot group membership update failed: ${error}`);
        }
    });

    bot.use(async (ctx, next) => {
        if (ctx.chat?.type !== "private") {
            return;
        }
        await next();
    });

    bot.command("start", async (ctx) => {
        const from = ctx.from;
        if (!from) return;
        const msgs = getNewsMessages(c, from.language_code);
        const userId = from.id;
        const existing = await c.env.KV.get(newsSubKey(userId));
        const subscriber: NewsSubscriber = {
            userId,
            chatId: ctx.chat.id,
            username: from.username || "",
            firstName: from.first_name || "",
            subscribedAt: Date.now(),
        };
        await c.env.KV.put(newsSubKey(userId), JSON.stringify(subscriber));

        let continued = 0;
        if (c.env.TELEGRAM_BOT_TOKEN) {
            try {
                const { continueVerificationAfterFollow } = await import("./verify");
                continued = await continueVerificationAfterFollow(
                    c,
                    new Telegram(c.env.TELEGRAM_BOT_TOKEN),
                    userId
                );
            } catch (error) {
                console.error(`Continue verification after follow failed: ${error}`);
            }
        }

        if (continued > 0) {
            await ctx.reply(msgs.TgNewsFollowContinuedMsg);
        } else {
            await ctx.reply(existing ? msgs.TgNewsAlreadySubscribedMsg : msgs.TgNewsWelcomeMsg);
        }
    });

    bot.command("stop", async (ctx) => {
        const from = ctx.from;
        if (!from) return;
        const msgs = getNewsMessages(c, from.language_code);
        await c.env.KV.delete(newsSubKey(from.id));
        await ctx.reply(msgs.TgNewsUnsubscribedMsg);
    });

    bot.command("help", async (ctx) => {
        const msgs = getNewsMessages(c, ctx.from?.language_code);
        await ctx.reply(msgs.TgNewsHelpMsg);
    });

    bot.on("text", async (ctx) => {
        const msgs = getNewsMessages(c, ctx.from?.language_code);
        await ctx.reply(msgs.TgNewsHelpMsg);
    });

    return bot;
}

export type AnnounceResult = {
    subscriberTotal: number;
    subscriberSuccess: number;
    subscriberFailed: number;
    subscriberRemoved: number;
    groupSent: boolean;
    groupPinned: boolean;
    groupError?: string;
};

const isUnreachableSubscriberError = (error: unknown): boolean => {
    const message = String(error).toLowerCase();
    return message.includes("403")
        || message.includes("blocked")
        || message.includes("deactivated")
        || message.includes("chat not found");
};

export const broadcastAnnouncement = async (
    c: Context<HonoCustomType>,
    token: string,
    options: { text: string; toSubscribers: boolean; toGroup: boolean; pin: boolean }
): Promise<AnnounceResult> => {
    const telegram = new Telegram(token);
    const result: AnnounceResult = {
        subscriberTotal: 0,
        subscriberSuccess: 0,
        subscriberFailed: 0,
        subscriberRemoved: 0,
        groupSent: false,
        groupPinned: false,
    };

    if (options.toSubscribers) {
        const subscribers = await listNewsSubscribers(c);
        result.subscriberTotal = subscribers.length;
        const batchSize = 20;
        for (let i = 0; i < subscribers.length; i += batchSize) {
            const batch = subscribers.slice(i, i + batchSize);
            await Promise.all(batch.map(async (sub) => {
                try {
                    await telegram.sendMessage(sub.chatId, options.text);
                    result.subscriberSuccess += 1;
                } catch (error) {
                    result.subscriberFailed += 1;
                    if (isUnreachableSubscriberError(error)) {
                        await c.env.KV.delete(newsSubKey(sub.userId));
                        result.subscriberRemoved += 1;
                    }
                }
            }));
        }
    }

    if (options.toGroup) {
        const settings = await loadTelegramSettings(c);
        const groupChatId = Number(settings.newsGroupChatId);
        if (!settings.newsGroupChatId || !Number.isFinite(groupChatId)) {
            result.groupError = "news group chat id is not configured yet";
        } else {
            try {
                const sent = await telegram.sendMessage(groupChatId, options.text);
                result.groupSent = true;
                if (options.pin && settings.newsPinAnnouncement) {
                    try {
                        await telegram.pinChatMessage(groupChatId, sent.message_id, {
                            disable_notification: true,
                        });
                        result.groupPinned = true;
                    } catch (error) {
                        result.groupError = `pin failed: ${error}`;
                    }
                }
            } catch (error) {
                result.groupError = String(error);
            }
        }
    }

    return result;
};

export const getNewsStatus = async (
    c: Context<HonoCustomType>,
    token: string
): Promise<Record<string, unknown>> => {
    const telegram = new Telegram(token);
    const info = await telegram.getWebhookInfo();
    const commands = await telegram.getMyCommands();
    const settings = await loadTelegramSettings(c);
    const subscribers = await listNewsSubscribers(c);
    return {
        info,
        commands,
        subscriberCount: subscribers.length,
        newsBotUsername: settings.newsBotUsername,
        newsGroupChatId: settings.newsGroupChatId,
        enableJoinNewsGate: settings.enableJoinNewsGate,
    };
};
