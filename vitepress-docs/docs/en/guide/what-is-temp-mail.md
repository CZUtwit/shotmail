# Introduction to Temporary Email

## ShotMail

ShotMail is an open-source temporary email service you can host on Cloudflare. Generate a separate address for a signup or app test and copy verification codes directly from the inbox. The project is maintained independently by dawn and builds on Dream Hunter’s MIT-licensed work.

Version 1.4.0 adds [inbox search across pages](./feature/mail-api.md), unread filtering and batch read updates. Mobile mailbox cards offer direct access to the inbox and group credentials, transfer and unlink actions under More.

In v1.3.0, [account-bound unlock codes](./feature/redeem-code.md) can be sent to a signed-in user’s email after a GitHub Star check. Redemption permanently removes the account’s address count limit. IP throttling and domain and mail rules still apply. This feature defaults to off. Upgrade the database to `v0.0.12`.

In v1.2.0, sign in or create an address from the redesigned home page. Filter the current inbox page by sender, subject or body. On mobile, choose **Multi Action** to download selected messages as a ZIP or delete them if the site allows it. Open **Attachments** above the message to view and download files. No database migration is required.

In v1.1.0, [domain health and abuse prevention](./feature/domain-health.md) lets admins check MX, pause new addresses on affected domains, receive Telegram alerts and set per-IP creation and per-inbox delivery and storage limits.

In v1.0.1, a failed mail insert stops forwarding and rejects the message. If you use the Telegram announcement bot, check and save the destination group ID in the admin panel.

Live demo: [shotmail.pages.dev](https://shotmail.pages.dev/), community: [Telegram group](https://t.me/dawn_shotmail).

Highlights:

- Multi-domain receiving and random addresses; signed-in users generate and bind an address in one click
- Local verification code extraction and optional Workers AI for authentication links
- Optional address expiry (`ENABLE_ADDRESS_EXPIRY`) with immediate rejection at expiry and scheduled cleanup
- Telegram Bot push, group join verification and ad cleanup
- Sending (UI/API/SMTP, DKIM), attachments with S3 storage, Webhook
- Neo-brutalist branded UI: three-step home guide, FAQ, responsive reading pane

See [Quick Start](/en/guide/quick-start) to deploy your own.

## What is Temporary Email

A temporary email, also known as disposable email or temporary email address, is a virtual mailbox used for temporarily receiving emails. Unlike regular mailboxes, temporary emails are designed to provide an anonymous and temporary email receiving solution.

Temporary emails are often provided by websites or online service providers. Users can use temporary email addresses when they need to register or receive verification emails, without exposing their real email address. The benefit of this is to protect personal privacy.
