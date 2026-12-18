import { Context } from "hono";
import { CONSTANTS } from "../constants";

export const DEFAULT_ANTISPAM_KEYWORDS: string[] = [
    "兼职", "刷单", "引流", "加微信", "加qq", "微信号", "日结", "躺赚",
    "博彩", "赌场", "网赌", "办证", "代充", "推广赚钱", "赚钱项目",
    "拉人头", "跑分", "洗钱", "裸聊", "约炮", "成人视频", "卖号", "收号",
    "群发", "广告推广", "点我头像", "看我主页",
];

export class TelegramSettings {
    enableAllowList: boolean;
    allowList: string[];
    miniAppUrl: string;
    enableGlobalMailPush: boolean;
    globalMailPushList: string[];
    webhookDomain: string;
    enableGroupVerify: boolean;
    verifyTimeoutMinutes: number;
    verifyMaxAttempts: number;
    verifyWelcomeMessage: string;
    enableGroupAntiSpam: boolean;
    antiSpamKeywords: string[];
    antiSpamBlockExternalTgLinks: boolean;
    antiSpamNewMemberLinkHours: number;
    enableJoinNewsGate: boolean;
    newsBotUsername: string;
    newsGroupChatId: string;
    newsPinAnnouncement: boolean;

    constructor(
        enableAllowList: boolean, allowList: string[], miniAppUrl: string,
        enableGlobalMailPush: boolean, globalMailPushList: string[],
        webhookDomain: string = "",
        enableGroupVerify: boolean = false,
        verifyTimeoutMinutes: number = 5,
        verifyMaxAttempts: number = 3,
        verifyWelcomeMessage: string = "",
        enableGroupAntiSpam: boolean = true,
        antiSpamKeywords: string[] = [...DEFAULT_ANTISPAM_KEYWORDS],
        antiSpamBlockExternalTgLinks: boolean = true,
        antiSpamNewMemberLinkHours: number = 24,
        enableJoinNewsGate: boolean = false,
        newsBotUsername: string = "",
        newsGroupChatId: string = "",
        newsPinAnnouncement: boolean = true
    ) {
        this.enableAllowList = enableAllowList;
        this.allowList = allowList;
        this.miniAppUrl = miniAppUrl;
        this.enableGlobalMailPush = enableGlobalMailPush;
        this.globalMailPushList = globalMailPushList;
        this.webhookDomain = webhookDomain;
        this.enableGroupVerify = enableGroupVerify;
        this.verifyTimeoutMinutes = verifyTimeoutMinutes;
        this.verifyMaxAttempts = verifyMaxAttempts;
        this.verifyWelcomeMessage = verifyWelcomeMessage;
        this.enableGroupAntiSpam = enableGroupAntiSpam;
        this.antiSpamKeywords = antiSpamKeywords;
        this.antiSpamBlockExternalTgLinks = antiSpamBlockExternalTgLinks;
        this.antiSpamNewMemberLinkHours = antiSpamNewMemberLinkHours;
        this.enableJoinNewsGate = enableJoinNewsGate;
        this.newsBotUsername = newsBotUsername;
        this.newsGroupChatId = newsGroupChatId;
        this.newsPinAnnouncement = newsPinAnnouncement;
    }
}

export const defaultTelegramSettings = (): TelegramSettings =>
    new TelegramSettings(false, [], "", false, []);

const clampInt = (value: unknown, fallback: number, min: number, max: number): number => {
    const num = typeof value === "number" ? value : parseInt(String(value ?? ""), 10);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(max, Math.max(min, Math.trunc(num)));
};

export const normalizeTelegramSettings = (raw: Partial<TelegramSettings> | null | undefined): TelegramSettings => {
    const settings = defaultTelegramSettings();
    if (!raw) return settings;
    settings.enableAllowList = !!raw.enableAllowList;
    settings.allowList = Array.isArray(raw.allowList) ? raw.allowList.map(String) : [];
    settings.miniAppUrl = typeof raw.miniAppUrl === "string" ? raw.miniAppUrl : "";
    settings.enableGlobalMailPush = !!raw.enableGlobalMailPush;
    settings.globalMailPushList = Array.isArray(raw.globalMailPushList) ? raw.globalMailPushList.map(String) : [];
    settings.webhookDomain = typeof raw.webhookDomain === "string"
        ? raw.webhookDomain.trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "")
        : "";
    settings.enableGroupVerify = !!raw.enableGroupVerify;
    settings.verifyTimeoutMinutes = clampInt(raw.verifyTimeoutMinutes, 5, 1, 60);
    settings.verifyMaxAttempts = clampInt(raw.verifyMaxAttempts, 3, 1, 10);
    settings.verifyWelcomeMessage = typeof raw.verifyWelcomeMessage === "string"
        ? raw.verifyWelcomeMessage.slice(0, 500)
        : "";
    settings.enableGroupAntiSpam = raw.enableGroupAntiSpam === undefined
        ? true
        : !!raw.enableGroupAntiSpam;
    settings.antiSpamKeywords = Array.isArray(raw.antiSpamKeywords)
        ? [...new Set(raw.antiSpamKeywords.map(k => String(k).trim().slice(0, 50)).filter(Boolean))].slice(0, 200)
        : [...DEFAULT_ANTISPAM_KEYWORDS];
    settings.antiSpamBlockExternalTgLinks = raw.antiSpamBlockExternalTgLinks === undefined
        ? true
        : !!raw.antiSpamBlockExternalTgLinks;
    settings.antiSpamNewMemberLinkHours = clampInt(raw.antiSpamNewMemberLinkHours, 24, 0, 720);
    settings.enableJoinNewsGate = !!raw.enableJoinNewsGate;
    const newsUsername = typeof raw.newsBotUsername === "string"
        ? raw.newsBotUsername.trim().replace(/^@/, "").slice(0, 32)
        : "";
    settings.newsBotUsername = /^[A-Za-z0-9_]{5,32}$/.test(newsUsername) ? newsUsername : "";
    const newsGroupChatId = typeof raw.newsGroupChatId === "string" || typeof raw.newsGroupChatId === "number"
        ? String(raw.newsGroupChatId).trim()
        : "";
    settings.newsGroupChatId = /^-[1-9]\d*$/.test(newsGroupChatId) && Number.isSafeInteger(Number(newsGroupChatId))
        ? newsGroupChatId
        : "";
    settings.newsPinAnnouncement = raw.newsPinAnnouncement === undefined
        ? true
        : !!raw.newsPinAnnouncement;
    return settings;
};

export const loadTelegramSettings = async (c: Context<HonoCustomType>): Promise<TelegramSettings> => {
    const raw = await c.env.KV.get<Partial<TelegramSettings>>(CONSTANTS.TG_KV_SETTINGS_KEY, "json");
    return normalizeTelegramSettings(raw);
};

export const updateTelegramSettings = async (
    c: Context<HonoCustomType>,
    patch: Partial<TelegramSettings>
): Promise<TelegramSettings> => {
    const raw = await c.env.KV.get<Partial<TelegramSettings>>(CONSTANTS.TG_KV_SETTINGS_KEY, "json");
    const settings = normalizeTelegramSettings({ ...(raw || {}), ...patch });
    await c.env.KV.put(CONSTANTS.TG_KV_SETTINGS_KEY, JSON.stringify(settings));
    return settings;
};

async function getTelegramSettings(c: Context<HonoCustomType>): Promise<Response> {
    return c.json(await loadTelegramSettings(c));
}

async function saveTelegramSettings(c: Context<HonoCustomType>): Promise<Response> {
    const input = await c.req.json<Partial<TelegramSettings>>();
    const settings = normalizeTelegramSettings(input);
    if (String(input.newsGroupChatId ?? "").trim() && !settings.newsGroupChatId) {
        return c.text("Invalid announcement group Chat ID", 400);
    }
    await c.env.KV.put(CONSTANTS.TG_KV_SETTINGS_KEY, JSON.stringify(settings));
    return c.json({ success: true })
}

export default {
    getTelegramSettings,
    saveTelegramSettings,
}
