// Standalone detector tests: run with `node antispam.test.mjs` (Node >= 23 strips TS types).
import assert from "node:assert";
import { detectAd, extractUrls } from "./src/telegram_api/antispam.ts";
import { normalizeTelegramSettings } from "./src/telegram_api/settings.ts";

const settings = normalizeTelegramSettings({});
const now = 1_700_000_000_000;
const base = {
    text: "",
    urls: [],
    forwardedFromChannel: false,
    joinedAt: null,
    now,
    chatUsername: "dawn_shotmail",
    botUsername: "ShotMailVerifyBot",
};
const run = (overrides) => detectAd({ ...base, ...overrides }, settings);

// Normal chat passes
assert.equal(run({ text: "这个临时邮箱怎么用啊" }).isAd, false);
assert.equal(run({ text: "官网是 shotmail.pages.dev", urls: ["https://shotmail.pages.dev"] }).isAd, false);
// Own group / bot links pass
assert.equal(run({ text: "群链接 t.me/dawn_shotmail", urls: ["t.me/dawn_shotmail"] }).isAd, false);
assert.equal(run({ text: "机器人 t.me/ShotMailVerifyBot", urls: ["https://t.me/ShotMailVerifyBot"] }).isAd, false);
// External telegram links are ads
assert.equal(run({ text: "加群 t.me/freemoney123", urls: ["t.me/freemoney123"] }).isAd, true);
assert.equal(run({ text: "点这里", urls: ["tg://resolve?domain=spamchannel"] }).isAd, true);
assert.equal(run({ text: "看", urls: ["https://telegram.me/othergroup"] }).isAd, true);
// Keywords (incl. spaced-out evasion)
assert.equal(run({ text: "兼职刷单日结，有意私聊" }).isAd, true);
assert.equal(run({ text: "兼 职 刷 单 赚钱" }).isAd, true);
assert.equal(run({ text: "加微信聊聊" }).isAd, true);
// Channel forward with link
assert.equal(run({ text: "好东西", urls: ["https://example.com/x"], forwardedFromChannel: true }).isAd, true);
assert.equal(run({ text: "好东西", forwardedFromChannel: true }).isAd, false);
// New member link window (24h default)
assert.equal(run({ text: "看这个 https://example.com", urls: ["https://example.com"], joinedAt: now - 3600e3 }).isAd, true);
assert.equal(run({ text: "看这个 https://example.com", urls: ["https://example.com"], joinedAt: now - 48 * 3600e3 }).isAd, false);
assert.equal(run({ text: "大家好", joinedAt: now - 3600e3 }).isAd, false);
// URL extraction from entities and text
const urls = extractUrls("去 t.me/abc 看看 https://example.com/a", [
    { type: "text_link", offset: 0, length: 1, url: "https://hidden.example" },
]);
assert.ok(urls.includes("t.me/abc"));
assert.ok(urls.includes("https://example.com/a"));
assert.ok(urls.includes("https://hidden.example"));

// Settings toggles respected
const relaxed = normalizeTelegramSettings({
    antiSpamBlockExternalTgLinks: false,
    antiSpamKeywords: [],
    antiSpamNewMemberLinkHours: 0,
});
assert.equal(detectAd({ ...base, text: "t.me/other", urls: ["t.me/other"] }, relaxed).isAd, false);
assert.equal(detectAd({ ...base, text: "兼职刷单" }, relaxed).isAd, false);
// Defaults: anti-spam on when settings JSON predates the feature
assert.equal(settings.enableGroupAntiSpam, true);
assert.ok(settings.antiSpamKeywords.length > 0);

console.log("antispam detector tests: all passed");
