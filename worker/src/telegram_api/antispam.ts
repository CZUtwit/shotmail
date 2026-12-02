import type { Context } from "hono";
import type { Telegraf, Context as TgContext } from "telegraf";

import { CONSTANTS } from "../constants";
import { TelegramSettings, loadTelegramSettings } from "./settings";

export type AdDetectInput = {
    text: string;
    urls: string[];
    forwardedFromChannel: boolean;
    joinedAt: number | null;
    now: number;
    chatUsername?: string;
    botUsername?: string;
};

export type AdDetectResult = {
    isAd: boolean;
    reason: string;
};

const URL_REGEX = /(?:https?:\/\/[^\s<>"']+|(?:t\.me|telegram\.me)\/[^\s<>"']+|tg:\/\/[^\s<>"']+)/gi;

export const extractUrls = (
    text: string,
    entities?: Array<{ type: string; offset: number; length: number; url?: string }>
): string[] => {
    const urls = new Set<string>();
    for (const entity of entities ?? []) {
        if (entity.type === "url") {
            urls.add(text.slice(entity.offset, entity.offset + entity.length));
        } else if (entity.type === "text_link" && entity.url) {
            urls.add(entity.url);
        }
    }
    for (const match of text.matchAll(URL_REGEX)) {
        urls.add(match[0]);
    }
    return [...urls];
};

const tgUsernameOf = (url: string): string | null => {
    const lower = url.toLowerCase();
    const resolveMatch = lower.match(/^tg:\/\/resolve\?domain=([a-z0-9_]+)/);
    if (resolveMatch) return resolveMatch[1];
    const hostMatch = lower.match(/(?:^|\/\/)(?:t\.me|telegram\.me)\/([a-z0-9_]+)/);
    if (hostMatch) return hostMatch[1];
    if (lower.startsWith("t.me/") || lower.startsWith("telegram.me/")) {
        const bare = lower.match(/^(?:t\.me|telegram\.me)\/([a-z0-9_]+)/);
        if (bare) return bare[1];
    }
    return null;
};

const normalizeForMatch = (value: string): string =>
    value.toLowerCase().replace(/[\s\u200b-\u200f\ufeff]+/g, "");

export const detectAd = (input: AdDetectInput, settings: TelegramSettings): AdDetectResult => {
    const hasUrl = input.urls.length > 0;

    if (settings.antiSpamBlockExternalTgLinks) {
        const allowed = new Set<string>();
        if (input.chatUsername) allowed.add(input.chatUsername.toLowerCase());
        if (input.botUsername) allowed.add(input.botUsername.toLowerCase());
        for (const url of input.urls) {
            const username = tgUsernameOf(url);
            if (username && !allowed.has(username)) {
                return { isAd: true, reason: `external telegram link: ${username}` };
            }
        }
    }

    if (settings.antiSpamKeywords.length > 0 && input.text) {
        const normalizedText = normalizeForMatch(input.text);
        for (const keyword of settings.antiSpamKeywords) {
            const normalizedKeyword = normalizeForMatch(keyword);
            if (normalizedKeyword && normalizedText.includes(normalizedKeyword)) {
                return { isAd: true, reason: `keyword: ${keyword}` };
            }
        }
    }

    if (input.forwardedFromChannel && hasUrl) {
        return { isAd: true, reason: "channel forward with link" };
    }

    if (settings.antiSpamNewMemberLinkHours > 0 && hasUrl && input.joinedAt) {
        const windowMs = settings.antiSpamNewMemberLinkHours * 60 * 60 * 1000;
        if (input.now - input.joinedAt < windowMs) {
            return { isAd: true, reason: "new member link" };
        }
    }

    return { isAd: false, reason: "" };
};

type GroupMessage = {
    message_id: number;
    text?: string;
    caption?: string;
    entities?: Array<{ type: string; offset: number; length: number; url?: string }>;
    caption_entities?: Array<{ type: string; offset: number; length: number; url?: string }>;
    forward_origin?: { type: string };
    from?: { id: number; is_bot?: boolean };
    sender_chat?: { id: number };
    chat: { id: number; type: string; username?: string };
};

const JOINED_KEY_PREFIX = `${CONSTANTS.TG_KV_PREFIX}:joined:`;
const ADMIN_KEY_PREFIX = `${CONSTANTS.TG_KV_PREFIX}:admin:`;
const DELETED_COUNT_KEY = `${CONSTANTS.TG_KV_PREFIX}:antispam:deleted`;

const joinedKey = (chatId: number, userId: number) => `${JOINED_KEY_PREFIX}${chatId}:${userId}`;
const adminKey = (chatId: number, userId: number) => `${ADMIN_KEY_PREFIX}${chatId}:${userId}`;

const isChatAdmin = async (
    c: Context<HonoCustomType>,
    ctx: TgContext,
    chatId: number,
    userId: number
): Promise<boolean> => {
    const cached = await c.env.KV.get(adminKey(chatId, userId));
    if (cached !== null) return cached === "1";
    const member = await ctx.telegram.getChatMember(chatId, userId);
    const admin = member.status === "administrator" || member.status === "creator";
    await c.env.KV.put(adminKey(chatId, userId), admin ? "1" : "0", { expirationTtl: 600 });
    return admin;
};

const handleGroupMessage = async (
    c: Context<HonoCustomType>,
    ctx: TgContext,
    message: GroupMessage | undefined
): Promise<void> => {
    if (!message) return;
    const chat = message.chat;
    if (chat.type !== "group" && chat.type !== "supergroup") return;
    if (message.sender_chat) return;
    const from = message.from;
    if (!from || from.is_bot) return;

    const settings = await loadTelegramSettings(c);
    if (!settings.enableGroupAntiSpam) return;

    let admin = false;
    try {
        admin = await isChatAdmin(c, ctx, chat.id, from.id);
    } catch (error) {
        console.error(`Anti-spam admin check failed: ${error}`);
        return;
    }
    if (admin) return;

    const text = message.text ?? message.caption ?? "";
    const entities = message.entities ?? message.caption_entities;
    const joinedRaw = settings.antiSpamNewMemberLinkHours > 0
        ? await c.env.KV.get(joinedKey(chat.id, from.id))
        : null;
    const joinedAt = joinedRaw ? Number(joinedRaw) : null;

    const result = detectAd({
        text,
        urls: extractUrls(text, entities),
        forwardedFromChannel: message.forward_origin?.type === "channel",
        joinedAt: joinedAt && Number.isFinite(joinedAt) ? joinedAt : null,
        now: Date.now(),
        chatUsername: chat.username,
        botUsername: ctx.botInfo?.username,
    }, settings);
    if (!result.isAd) return;

    try {
        await ctx.telegram.deleteMessage(chat.id, message.message_id);
        console.log(`Anti-spam deleted message ${message.message_id} in chat ${chat.id}: ${result.reason}`);
        const count = Number(await c.env.KV.get(DELETED_COUNT_KEY) ?? "0");
        await c.env.KV.put(DELETED_COUNT_KEY, String((Number.isFinite(count) ? count : 0) + 1));
    } catch (error) {
        console.error(`Anti-spam delete failed: ${error}`);
    }
};

export const registerAntiSpamHandlers = (c: Context<HonoCustomType>, bot: Telegraf): void => {
    bot.on("chat_member", async (ctx) => {
        try {
            const update = ctx.update.chat_member;
            if (!update) return;
            const newMember = update.new_chat_member;
            const isMember = newMember.status === "member"
                || (newMember.status === "restricted" && newMember.is_member);
            if (!isMember) return;
            await c.env.KV.put(
                joinedKey(update.chat.id, newMember.user.id),
                String(Date.now()),
                { expirationTtl: 7 * 24 * 60 * 60 }
            );
        } catch (error) {
            console.error(`Anti-spam join record failed: ${error}`);
        }
    });

    bot.on("message", async (ctx, next) => {
        try {
            await handleGroupMessage(c, ctx, ctx.message as unknown as GroupMessage | undefined);
        } catch (error) {
            console.error(`Anti-spam message handling failed: ${error}`);
        }
        return next();
    });

    bot.on("edited_message", async (ctx, next) => {
        try {
            await handleGroupMessage(c, ctx, ctx.editedMessage as unknown as GroupMessage | undefined);
        } catch (error) {
            console.error(`Anti-spam edited message handling failed: ${error}`);
        }
        return next();
    });
};
