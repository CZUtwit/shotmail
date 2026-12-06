# Introduction to Temporary Email

## ShotMail

ShotMail is an independently developed free temporary email service (current version v1.0.0), evolved from Dream Hunter's open-source project (MIT) and running on Cloudflare (Pages + Workers + D1/KV + Email Routing) at zero cost.

Live demo: [shotmail.pages.dev](https://shotmail.pages.dev/), community: [Telegram group](https://t.me/dawn_shotmail).

Highlights:

- Multi-domain receiving and random addresses; signed-in users generate and bind an address in one click
- AI extraction of verification codes and auth links, one-click copy in the inbox
- Optional address expiry (`ENABLE_ADDRESS_EXPIRY`) with automatic cleanup
- Telegram Bot push, group join verification and ad cleanup
- Sending (UI/API/SMTP, DKIM), attachments with S3 storage, Webhook
- Neo-brutalist branded UI: three-step home guide, FAQ, mobile fixed action bar

See [Quick Start](/en/guide/quick-start) to deploy your own.

## What is Temporary Email

A temporary email, also known as disposable email or temporary email address, is a virtual mailbox used for temporarily receiving emails. Unlike regular mailboxes, temporary emails are designed to provide an anonymous and temporary email receiving solution.

Temporary emails are often provided by websites or online service providers. Users can use temporary email addresses when they need to register or receive verification emails, without exposing their real email address. The benefit of this is to protect personal privacy.
