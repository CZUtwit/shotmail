import { Context, Hono } from 'hono'
import { ServerResponse } from 'node:http'
import { Writable } from 'node:stream'
import { Telegraf } from 'telegraf'

import { newTelegramBot, initTelegramBotCommands, sendMailToTelegram } from './telegram'
import settings, { loadTelegramSettings, updateTelegramSettings } from './settings'
import { newNewsBot, initNewsBotCommands, getNewsStatus, broadcastAnnouncement } from './news'
import miniapp from './miniapp'
import i18n from '../i18n'

export const api = new Hono<HonoCustomType>();
export { sendMailToTelegram }

const ALLOWED_UPDATES = ["message", "edited_message", "callback_query", "chat_join_request", "chat_member", "my_chat_member"] as const;
const NEWS_ALLOWED_UPDATES = ["message", "my_chat_member"] as const;

const getWebhookSecret = async (token: string, scope: "telegram" | "news" = "telegram"): Promise<string> => {
    const digest = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(
            scope === "news"
                ? `shotmail-telegram-webhook:news:${token}`
                : `shotmail-telegram-webhook:${token}`
        )
    );
    return Array.from(new Uint8Array(digest))
        .map(b => b.toString(16).padStart(2, "0"))
        .join("")
        .slice(0, 32);
};

const handleBotUpdate = async (c: Context<HonoCustomType>, bot: Telegraf) => {
    let body = null;
    const res = new Writable();
    Object.assign(res, {
        headersSent: false,
        setHeader: (name: string, value: string) => c.header(name, value),
        end: (data: any) => body = data,
    });
    const reqJson = await c.req.json();
    await bot.handleUpdate(reqJson, res as ServerResponse);
    return c.body(body);
};

api.use("/telegram/*", async (c, next) => {
    const msgs = i18n.getMessagesbyContext(c);
    const isNews = c.req.path.startsWith("/telegram/news/");
    if (isNews ? !c.env.TELEGRAM_NEWS_BOT_TOKEN : !c.env.TELEGRAM_BOT_TOKEN) {
        return c.text(msgs.TgBotTokenRequiredMsg, 400);
    }
    if (!c.env.KV) {
        return c.text(msgs.KVNotAvailableMsg, 400);
    }
    return await next();
});

api.use("/admin/telegram/*", async (c, next) => {
    const msgs = i18n.getMessagesbyContext(c);
    const isNews = c.req.path.startsWith("/admin/telegram/news/");
    if (isNews ? !c.env.TELEGRAM_NEWS_BOT_TOKEN : !c.env.TELEGRAM_BOT_TOKEN) {
        return c.text(msgs.TgBotTokenRequiredMsg, 400);
    }
    if (!c.env.KV) {
        return c.text(msgs.KVNotAvailableMsg, 400);
    }
    return await next();
});

api.post("/telegram/webhook", async (c) => {
    const token = c.env.TELEGRAM_BOT_TOKEN;
    if (c.req.header("x-telegram-bot-api-secret-token") !== await getWebhookSecret(token)) {
        return c.text("Forbidden", 403);
    }
    return await handleBotUpdate(c, newTelegramBot(c, token));
});

api.post("/telegram/news/webhook", async (c) => {
    const token = c.env.TELEGRAM_NEWS_BOT_TOKEN as string;
    if (c.req.header("x-telegram-bot-api-secret-token") !== await getWebhookSecret(token, "news")) {
        return c.text("Forbidden", 403);
    }
    return await handleBotUpdate(c, newNewsBot(c, token));
});

api.post("/admin/telegram/init", async (c) => {
    const tgSettings = await loadTelegramSettings(c);
    const domain = tgSettings.webhookDomain || new URL(c.req.url).host;
    const token = c.env.TELEGRAM_BOT_TOKEN;
    const webhookUrl = `https://${domain}/telegram/webhook`;
    console.log(`setting webhook to ${webhookUrl}`);
    const bot = newTelegramBot(c, token);
    await bot.telegram.setWebhook(webhookUrl, {
        secret_token: await getWebhookSecret(token),
        allowed_updates: [...ALLOWED_UPDATES],
    });
    await initTelegramBotCommands(c, bot);
    return c.json({
        message: "webhook set successfully",
        webhookUrl,
    });
});

api.get("/admin/telegram/status", async (c) => {
    const token = c.env.TELEGRAM_BOT_TOKEN;
    const bot = newTelegramBot(c, token);
    const info = await bot.telegram.getWebhookInfo()
    const commands = await bot.telegram.getMyCommands()
    return c.json({ info, commands });
});

api.post("/admin/telegram/news/init", async (c) => {
    const tgSettings = await loadTelegramSettings(c);
    const domain = tgSettings.webhookDomain || new URL(c.req.url).host;
    const token = c.env.TELEGRAM_NEWS_BOT_TOKEN as string;
    const webhookUrl = `https://${domain}/telegram/news/webhook`;
    console.log(`setting news webhook to ${webhookUrl}`);
    const bot = newNewsBot(c, token);
    await bot.telegram.setWebhook(webhookUrl, {
        secret_token: await getWebhookSecret(token, "news"),
        allowed_updates: [...NEWS_ALLOWED_UPDATES],
    });
    await initNewsBotCommands(bot);
    const me = await bot.telegram.getMe();
    await updateTelegramSettings(c, { newsBotUsername: me.username || "" });
    return c.json({
        message: "news webhook set successfully",
        webhookUrl,
        username: me.username,
    });
});

api.get("/admin/telegram/news/status", async (c) => {
    return c.json(await getNewsStatus(c, c.env.TELEGRAM_NEWS_BOT_TOKEN as string));
});

api.post("/admin/telegram/news/announce", async (c) => {
    const body = await c.req.json<{
        text?: string;
        toSubscribers?: boolean;
        toGroup?: boolean;
        expectedGroupChatId?: string;
        pin?: boolean;
    }>();
    if (!body || typeof body.text !== "string"
        || [body.toSubscribers, body.toGroup, body.pin].some(value => value !== undefined && typeof value !== "boolean")) {
        return c.text(i18n.getMessagesbyContext(c).InvalidRequestBodyMsg, 400);
    }
    const text = body.text.trim();
    if (!text) {
        return c.text("announcement text is required", 400);
    }
    if (text.length > 4096) {
        return c.text("announcement text too long", 400);
    }
    const toSubscribers = body.toSubscribers !== false;
    const toGroup = body.toGroup !== false;
    if (!toSubscribers && !toGroup) {
        return c.text("Select at least one announcement destination", 400);
    }
    // Resolve the group once, before delivering any copies to subscribers.
    const group = toGroup ? await loadTelegramSettings(c) : undefined;
    if (group && (!group.newsGroupChatId
        || (body.expectedGroupChatId !== undefined && body.expectedGroupChatId !== group.newsGroupChatId))) {
        return c.text(i18n.getMessagesbyContext(c).TgNewsGroupMismatchMsg, 409);
    }
    const result = await broadcastAnnouncement(c, c.env.TELEGRAM_NEWS_BOT_TOKEN as string, {
        text,
        toSubscribers,
        groupChatId: group?.newsGroupChatId,
        pin: body.pin !== false && !!group?.newsPinAnnouncement,
    });
    return c.json(result);
});

api.get("/admin/telegram/settings", settings.getTelegramSettings);
api.post("/admin/telegram/settings", settings.saveTelegramSettings);
api.post("/telegram/get_bind_address", miniapp.getTelegramBindAddress);
api.post("/telegram/new_address", miniapp.newTelegramAddress);
api.post("/telegram/bind_address", miniapp.bindAddress);
api.post("/telegram/unbind_address", miniapp.unbindAddress);
api.post("/telegram/get_mail", miniapp.getMail);
