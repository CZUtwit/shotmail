import { Context } from "hono";
import { Markup, Telegram, Telegraf, Context as TgContext } from "telegraf";

import { CONSTANTS } from "../constants";
import i18n from "../i18n";
import { LocaleMessages } from "../i18n/type";
import { TelegramSettings, loadTelegramSettings } from "./settings";
import { isNewsSubscriber } from "./news";

type PendingVerification = {
    chatId: number;
    userId: number;
    userChatId: number;
    answer: number;
    attempts: number;
    expiresAt: number;
    lang: string;
    chatTitle: string;
    stage?: "awaiting_follow" | "awaiting_answer";
};

const VERIFY_KEY_PREFIX = `${CONSTANTS.TG_KV_PREFIX}:verify:`;
const verifyKey = (chatId: number, userId: number) => `${VERIFY_KEY_PREFIX}${chatId}:${userId}`;

const getVerifyMessages = (
    c: Context<HonoCustomType>,
    languageCode?: string
): { msgs: LocaleMessages; lang: string } => {
    const lang = languageCode
        ? (languageCode.startsWith("zh") ? "zh" : "en")
        : (c.env.DEFAULT_LANG || "zh");
    return { msgs: i18n.getMessages(lang), lang };
};

const randomInt = (min: number, max: number): number =>
    Math.floor(Math.random() * (max - min + 1)) + min;

const generateQuestion = (): { expression: string; answer: number; options: number[] } => {
    const op = randomInt(0, 2);
    let a = 0;
    let b = 0;
    let answer = 0;
    let symbol = "+";
    if (op === 0) {
        a = randomInt(3, 29);
        b = randomInt(3, 29);
        answer = a + b;
        symbol = "+";
    } else if (op === 1) {
        a = randomInt(5, 39);
        b = randomInt(2, a - 1);
        answer = a - b;
        symbol = "−";
    } else {
        a = randomInt(2, 9);
        b = randomInt(3, 9);
        answer = a * b;
        symbol = "×";
    }
    const options = new Set<number>([answer]);
    while (options.size < 4) {
        const delta = [1, -1, 2, -2, 3, -3, 10, -10][randomInt(0, 7)];
        const candidate = answer + delta;
        if (candidate >= 0) options.add(candidate);
    }
    return {
        expression: `${a} ${symbol} ${b}`,
        answer,
        options: [...options].sort(() => Math.random() - 0.5),
    };
};

const buildKeyboard = (chatId: number, userId: number, options: number[]) =>
    Markup.inlineKeyboard([
        options.slice(0, 2).map(opt => Markup.button.callback(String(opt), `vfy|${chatId}|${userId}|${opt}`)),
        options.slice(2, 4).map(opt => Markup.button.callback(String(opt), `vfy|${chatId}|${userId}|${opt}`)),
    ]);

const buildQuestionText = (
    msgs: LocaleMessages,
    settings: TelegramSettings,
    pending: PendingVerification,
    expression: string
): string => msgs.TgVerifyQuestionMsg
    .replace("{chat}", pending.chatTitle)
    .replace("{question}", expression)
    .replace("{minutes}", String(settings.verifyTimeoutMinutes))
    .replace("{attempts}", String(settings.verifyMaxAttempts));

const startQuestionStage = async (
    c: Context<HonoCustomType>,
    telegram: Telegram,
    settings: TelegramSettings,
    pending: PendingVerification,
    msgs: LocaleMessages
): Promise<void> => {
    const question = generateQuestion();
    pending.answer = question.answer;
    pending.stage = "awaiting_answer";
    await c.env.KV.put(verifyKey(pending.chatId, pending.userId), JSON.stringify(pending), { expirationTtl: 86400 });
    await telegram.sendMessage(pending.userChatId, buildQuestionText(msgs, settings, pending, question.expression), {
        ...buildKeyboard(pending.chatId, pending.userId, question.options),
    });
};

const declineAndCleanup = async (
    c: Context<HonoCustomType>,
    telegram: Telegram,
    pending: PendingVerification
): Promise<void> => {
    try {
        await telegram.declineChatJoinRequest(pending.chatId, pending.userId);
    } catch (error) {
        console.error(`Decline join request failed: ${error}`);
    }
    await c.env.KV.delete(verifyKey(pending.chatId, pending.userId));
};

export const sweepExpiredVerifications = async (
    c: Context<HonoCustomType>,
    telegram: Telegram,
    settings?: TelegramSettings
): Promise<void> => {
    const cfg = settings ?? await loadTelegramSettings(c);
    if (!cfg.enableGroupVerify) return;
    let cursor: string | undefined;
    do {
        const list = await c.env.KV.list({ prefix: VERIFY_KEY_PREFIX, cursor, limit: 100 });
        for (const key of list.keys) {
            const pending = await c.env.KV.get<PendingVerification>(key.name, "json");
            if (!pending) {
                await c.env.KV.delete(key.name);
                continue;
            }
            if (Date.now() > pending.expiresAt) {
                await declineAndCleanup(c, telegram, pending);
            }
        }
        cursor = list.list_complete ? undefined : list.cursor;
    } while (cursor);
};

export const handleChatJoinRequest = async (
    c: Context<HonoCustomType>,
    telegram: Telegram,
    request: {
        chat: { id: number; title?: string };
        from: { id: number; language_code?: string };
        user_chat_id: number;
    }
): Promise<void> => {
    const settings = await loadTelegramSettings(c);
    if (!settings.enableGroupVerify) return;
    await sweepExpiredVerifications(c, telegram, settings);

    const chatId = request.chat.id;
    const userId = request.from.id;
    const { msgs, lang } = getVerifyMessages(c, request.from.language_code);
    const pending: PendingVerification = {
        chatId,
        userId,
        userChatId: request.user_chat_id,
        answer: 0,
        attempts: 0,
        expiresAt: Date.now() + settings.verifyTimeoutMinutes * 60 * 1000,
        lang,
        chatTitle: request.chat.title || "",
        stage: "awaiting_answer",
    };

    const gateActive = settings.enableJoinNewsGate
        && !!settings.newsBotUsername
        && !!c.env.TELEGRAM_NEWS_BOT_TOKEN;
    if (gateActive && !(await isNewsSubscriber(c, userId))) {
        pending.stage = "awaiting_follow";
        await c.env.KV.put(verifyKey(chatId, userId), JSON.stringify(pending), { expirationTtl: 86400 });
        const text = msgs.TgVerifyFollowRequiredMsg
            .replace("{chat}", pending.chatTitle)
            .replace("{bot}", settings.newsBotUsername)
            .replace("{minutes}", String(settings.verifyTimeoutMinutes));
        await telegram.sendMessage(request.user_chat_id, text, {
            ...Markup.inlineKeyboard([
                [Markup.button.url(msgs.TgVerifyFollowBtn, `https://t.me/${settings.newsBotUsername}?start=join`)],
                [Markup.button.callback(msgs.TgVerifyFollowDoneBtn, `vfyfollow|${chatId}|${userId}`)],
            ]),
        });
        return;
    }

    await startQuestionStage(c, telegram, settings, pending, msgs);
};

export const handleVerifyCallback = async (
    c: Context<HonoCustomType>,
    ctx: TgContext
): Promise<void> => {
    const data = ctx.callbackQuery && "data" in ctx.callbackQuery ? ctx.callbackQuery.data : undefined;
    if (!data) return;

    if (data.startsWith("vfyfollow|")) {
        const [, chatIdRaw, userIdRaw] = data.split("|");
        const chatId = Number(chatIdRaw);
        const userId = Number(userIdRaw);
        if (!Number.isFinite(chatId) || !Number.isFinite(userId)) return;

        const settings = await loadTelegramSettings(c);
        const pending = await c.env.KV.get<PendingVerification>(verifyKey(chatId, userId), "json");
        const msgs = pending
            ? i18n.getMessages(pending.lang)
            : getVerifyMessages(c, ctx.callbackQuery?.from.language_code).msgs;

        if (ctx.callbackQuery?.from.id !== userId) {
            await ctx.answerCbQuery(msgs.TgVerifyNotForYouMsg);
            return;
        }
        if (!pending || pending.stage !== "awaiting_follow") {
            await ctx.answerCbQuery(msgs.TgVerifyExpiredMsg);
            return;
        }
        if (Date.now() > pending.expiresAt) {
            await declineAndCleanup(c, ctx.telegram, pending);
            await ctx.editMessageText(msgs.TgVerifyExpiredMsg);
            await ctx.answerCbQuery(msgs.TgVerifyExpiredMsg);
            return;
        }
        if (!(await isNewsSubscriber(c, userId))) {
            await ctx.answerCbQuery(msgs.TgVerifyNotFollowedMsg, { show_alert: true });
            return;
        }
        const question = generateQuestion();
        pending.answer = question.answer;
        pending.stage = "awaiting_answer";
        await c.env.KV.put(verifyKey(chatId, userId), JSON.stringify(pending), { expirationTtl: 86400 });
        await ctx.editMessageText(buildQuestionText(msgs, settings, pending, question.expression), {
            ...buildKeyboard(chatId, userId, question.options),
        });
        await ctx.answerCbQuery(msgs.TgVerifyFollowOkMsg);
        return;
    }

    if (!data.startsWith("vfy|")) return;
    const [, chatIdRaw, userIdRaw, optionRaw] = data.split("|");
    const chatId = Number(chatIdRaw);
    const userId = Number(userIdRaw);
    const option = Number(optionRaw);
    if (!Number.isFinite(chatId) || !Number.isFinite(userId) || !Number.isFinite(option)) return;

    const settings = await loadTelegramSettings(c);
    const pending = await c.env.KV.get<PendingVerification>(verifyKey(chatId, userId), "json");
    const msgs = pending
        ? i18n.getMessages(pending.lang)
        : getVerifyMessages(c, ctx.callbackQuery?.from.language_code).msgs;

    if (ctx.callbackQuery?.from.id !== userId) {
        await ctx.answerCbQuery(msgs.TgVerifyNotForYouMsg);
        return;
    }
    if (!pending) {
        await ctx.answerCbQuery(msgs.TgVerifyExpiredMsg);
        await ctx.editMessageText(msgs.TgVerifyExpiredMsg);
        return;
    }
    if (Date.now() > pending.expiresAt) {
        await declineAndCleanup(c, ctx.telegram, pending);
        await ctx.editMessageText(msgs.TgVerifyExpiredMsg);
        await ctx.answerCbQuery(msgs.TgVerifyExpiredMsg);
        return;
    }
    if (pending.stage === "awaiting_follow") {
        await ctx.answerCbQuery(msgs.TgVerifyNotFollowedMsg, { show_alert: true });
        return;
    }
    if (option === pending.answer) {
        await ctx.telegram.approveChatJoinRequest(chatId, userId);
        await c.env.KV.delete(verifyKey(chatId, userId));
        const successText = msgs.TgVerifySuccessMsg.replace("{chat}", pending.chatTitle);
        const welcome = settings.verifyWelcomeMessage.trim();
        await ctx.editMessageText(welcome ? `${successText}\n\n${welcome}` : successText);
        await ctx.answerCbQuery(successText);
        return;
    }

    pending.attempts += 1;
    if (pending.attempts >= settings.verifyMaxAttempts) {
        await declineAndCleanup(c, ctx.telegram, pending);
        await ctx.editMessageText(msgs.TgVerifyFailedMsg);
        await ctx.answerCbQuery(msgs.TgVerifyFailedMsg);
        return;
    }
    const question = generateQuestion();
    pending.answer = question.answer;
    await c.env.KV.put(verifyKey(chatId, userId), JSON.stringify(pending), { expirationTtl: 86400 });
    const wrongText = msgs.TgVerifyWrongMsg.replace(
        "{left}",
        String(settings.verifyMaxAttempts - pending.attempts)
    );
    await ctx.editMessageText(`${wrongText}\n\n${question.expression} = ?`, {
        ...buildKeyboard(chatId, userId, question.options),
    });
    await ctx.answerCbQuery(wrongText);
};

export const continueVerificationAfterFollow = async (
    c: Context<HonoCustomType>,
    telegram: Telegram,
    userId: number
): Promise<number> => {
    const settings = await loadTelegramSettings(c);
    if (!settings.enableGroupVerify) return 0;
    let continued = 0;
    let cursor: string | undefined;
    do {
        const list = await c.env.KV.list({ prefix: VERIFY_KEY_PREFIX, cursor, limit: 100 });
        for (const key of list.keys) {
            const pending = await c.env.KV.get<PendingVerification>(key.name, "json");
            if (!pending || pending.userId !== userId || pending.stage !== "awaiting_follow") {
                continue;
            }
            if (Date.now() > pending.expiresAt) {
                await declineAndCleanup(c, telegram, pending);
                continue;
            }
            const msgs = i18n.getMessages(pending.lang);
            await startQuestionStage(c, telegram, settings, pending, msgs);
            continued += 1;
        }
        cursor = list.list_complete ? undefined : list.cursor;
    } while (cursor);
    return continued;
};

export const registerVerifyHandlers = (c: Context<HonoCustomType>, bot: Telegraf): void => {
    bot.on("chat_join_request", async (ctx) => {
        try {
            const request = ctx.update.chat_join_request;
            if (!request) return;
            await handleChatJoinRequest(c, ctx.telegram, request);
        } catch (error) {
            console.error(`Verify join request failed: ${error}`);
        }
    });

    bot.action(/^vfy\|/, async (ctx) => {
        try {
            await handleVerifyCallback(c, ctx);
        } catch (error) {
            console.error(`Verify callback failed: ${error}`);
            try {
                await ctx.answerCbQuery();
            } catch (answerError) {
                console.error(`Answer verify callback failed: ${answerError}`);
            }
        }
    });

    bot.action(/^vfyfollow\|/, async (ctx) => {
        try {
            await handleVerifyCallback(c, ctx);
        } catch (error) {
            console.error(`Verify follow callback failed: ${error}`);
            try {
                await ctx.answerCbQuery();
            } catch (answerError) {
                console.error(`Answer verify follow callback failed: ${answerError}`);
            }
        }
    });

    bot.on("my_chat_member", async (ctx) => {
        try {
            const update = ctx.update.my_chat_member;
            if (!update || update.new_chat_member.status !== "administrator") return;
            const settings = await loadTelegramSettings(c);
            if (!settings.enableGroupVerify) return;
            const msgs = i18n.getMessages(c.env.DEFAULT_LANG || "zh");
            await ctx.telegram.sendMessage(update.chat.id, msgs.TgVerifyEnabledNoticeMsg);
        } catch (error) {
            console.error(`Verify notice failed: ${error}`);
        }
    });
};
