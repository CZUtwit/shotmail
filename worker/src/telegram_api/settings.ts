import { Context } from "hono";
import { CONSTANTS } from "../constants";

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

    constructor(
        enableAllowList: boolean, allowList: string[], miniAppUrl: string,
        enableGlobalMailPush: boolean, globalMailPushList: string[],
        webhookDomain: string = "",
        enableGroupVerify: boolean = false,
        verifyTimeoutMinutes: number = 5,
        verifyMaxAttempts: number = 3,
        verifyWelcomeMessage: string = ""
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
    return settings;
};

export const loadTelegramSettings = async (c: Context<HonoCustomType>): Promise<TelegramSettings> => {
    const raw = await c.env.KV.get<Partial<TelegramSettings>>(CONSTANTS.TG_KV_SETTINGS_KEY, "json");
    return normalizeTelegramSettings(raw);
};

async function getTelegramSettings(c: Context<HonoCustomType>): Promise<Response> {
    return c.json(await loadTelegramSettings(c));
}

async function saveTelegramSettings(c: Context<HonoCustomType>): Promise<Response> {
    const settings = normalizeTelegramSettings(await c.req.json<Partial<TelegramSettings>>());
    await c.env.KV.put(CONSTANTS.TG_KV_SETTINGS_KEY, JSON.stringify(settings));
    return c.json({ success: true })
}

export default {
    getTelegramSettings,
    saveTelegramSettings,
}
