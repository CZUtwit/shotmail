<!-- markdownlint-disable-file MD033 MD045 -->
# ShotMail - Free Temporary Email Service

<p align="center">
  <a href="https://shotmail-study.pages.dev" target="_blank">
    <img alt="docs" src="https://img.shields.io/badge/docs-grey?logo=vitepress">
  </a>
  <a href="https://github.com/CZUtwit/shotmail/releases/latest" target="_blank">
    <img src="https://img.shields.io/github/v/release/CZUtwit/shotmail">
  </a>
  <a href="https://github.com/CZUtwit/shotmail/blob/main/LICENSE" target="_blank">
    <img alt="MIT License" src="https://img.shields.io/github/license/CZUtwit/shotmail">
  </a>
  <a href="https://github.com/CZUtwit/shotmail/graphs/contributors" target="_blank">
   <img alt="GitHub contributors" src="https://img.shields.io/github/contributors/CZUtwit/shotmail">
  </a>
  <a href="">
    <img alt="GitHub top language" src="https://img.shields.io/github/languages/top/CZUtwit/shotmail">
  </a>
  <a href="">
    <img src="https://img.shields.io/github/last-commit/CZUtwit/shotmail">
  </a>
</p>

<p align="center">
  <a href="https://hellogithub.com/repository/2ccc64bb1ba346b480625f584aa19eb1" target="_blank">
    <img src="https://abroad.hellogithub.com/v1/widgets/recommend.svg?rid=2ccc64bb1ba346b480625f584aa19eb1&claim_uid=FxNypXK7UQ9OECT" alt="Featured｜HelloGitHub" height="30"/>
  </a>
</p>

<p align="center">
  <a href="README.md">中文文档</a> |
  <a href="README_EN.md">English Document</a> |
  <a href="README_JA.md">日本語ドキュメント</a>
</p>

> This project is for learning and personal use only. Please do not use it for any illegal activities, or you will be responsible for the consequences.

ShotMail is an open-source temporary email service you can host on Cloudflare. Generate an address on one of your domains to test a signup flow or receive a verification code without sharing your everyday email. Maintained independently by dawn, ShotMail builds on Dream Hunter’s MIT-licensed project.

- **Domain controls** — Check MX, pause new addresses on affected domains and set per-IP creation and per-inbox delivery and storage limits.
- **Verification codes** — Copy codes from the inbox. Local rules run on the Worker without an AI model.
- **Optional expiry** — Addresses with a deadline reject new mail at expiry when enabled. Scheduled cleanup runs separately.
- **Telegram** — Receive mail alerts, manage group entry and publish announcements to subscribers or an admin-selected group.
- **Modern UI** - Responsive design with multi-language support and easy operation
- **Address Password** - Support setting individual passwords for email addresses to enhance security
- **Agent-friendly** - [Agent email](vitepress-docs/docs/en/guide/feature/agent-email.md) API and guide for AI agents
- **Mobile admin** - Community client [CloudMail](https://github.com/Lur1N77777/CloudMail) for Android admin and mailbox management

## Deployment Documentation - Quick Start

[Documentation](https://shotmail-study.pages.dev) | [Github Action Deployment Guide](https://shotmail-study.pages.dev/en/guide/actions/github-action.html)

<a href="https://shotmail-study.pages.dev/en/guide/actions/github-action.html">
  <img src="https://deploy.workers.cloudflare.com/button" alt="Deploy to Cloudflare Workers" height="32">
</a>

## Changelog

**In development** · [Home page motion](assets/home-motion.mp4) supports pausing the ticker and reduced motion. Admins can [search active blocks](assets/creation-guard/demo.mp4) by IP or Telegram user, check time remaining and release a block early. Automatic blocking is off by default.

**v1.4.0** adds inbox search across pages. Type to filter the current page or press Enter to search all messages. With read tracking enabled, filter unread mail and mark a selection as read. Mailbox cards on phones and tablets put credentials, transfer and unlinking under More.

When adding a mailbox, the panel beside the form shows credential tips, password help or a preview of the new address. Phones show the form first. Use the arrow keys to switch tabs. Animations respect your reduced motion setting.

<p align="center">
  <a href="assets/v1.4.0/mailboxes.png"><img src="assets/v1.4.0/mailboxes.png" width="74%" alt="Desktop mailboxes"></a>
  <a href="assets/v1.4.0/mailboxes-mobile.png"><img src="assets/v1.4.0/mailboxes-mobile.png" width="23%" alt="Mobile mailbox cards"></a>
</p>

[Setup demo](assets/v1.4.0/setup-demo.mp4) · [Desktop setup](assets/v1.4.0/setup.png) · [Mobile setup](assets/v1.4.0/setup-mobile.png) · [Inbox](assets/v1.4.0/inbox.png) · [Homepage features](assets/v1.4.0/features.png) · [Mail API](vitepress-docs/docs/en/guide/feature/mail-api.md)

**v1.3.0** adds account-bound address unlock codes. On sites that enable the feature, users authorize a read-only GitHub Star check. ShotMail sends a 15-minute code only to the signed-in account’s email. Redemption permanently removes the account’s address count limit. IP throttling, domain restrictions, CAPTCHA and mail controls still apply.

Disabled by default. Migrate the database to `v0.0.12` and review the [setup guide and GitHub policy notice](vitepress-docs/docs/en/guide/feature/redeem-code.md). [Desktop preview](assets/v1.3.0/redeem.png) · [Mobile preview](assets/v1.3.0/redeem-mobile.png) · [Changelog](CHANGELOG_EN.md#main)

The desktop console pairs a sidebar with the mailbox table or a split message reader. On phones, each mailbox has its own card with direct access to Inbox and Sent. Sorting and bulk actions remain available.

<p align="center">
  <a href="assets/v1.3.0/admin.png"><img src="assets/v1.3.0/admin.png" width="74%" alt="Desktop mailbox management in Chinese"></a>
  <a href="assets/v1.3.0/admin-mobile.png"><img src="assets/v1.3.0/admin-mobile.png" width="23%" alt="Mobile mailbox cards in Chinese"></a>
</p>

[Desktop reader](assets/v1.3.0/reader.png) · [Mobile reader](assets/v1.3.0/reader-mobile.png) · [Domain health](assets/v1.3.0/domain-health.png) · [Mobile domain health](assets/v1.3.0/domain-health-mobile.png)

**v1.2.0** refreshes sign-in and address creation. Filter the current page by sender, subject or body, see the attachment count above each message and select multiple emails on a phone to download or delete. [Changelog](CHANGELOG_EN.md#main)

<p align="center">
  <a href="assets/v1.2.0/home.png"><img src="assets/v1.2.0/home.png" width="76%" alt="ShotMail home page in Chinese"></a>
  <a href="assets/v1.2.0/mobile.png"><img src="assets/v1.2.0/mobile.png" width="20%" alt="Mobile inbox in Chinese"></a>
</p>

[Desktop reader](assets/v1.2.0/inbox.png) · [Mobile selection](assets/v1.2.0/select.png)

**v1.1.0** adds [domain health and abuse prevention](vitepress-docs/docs/en/guide/feature/domain-health.md). Schedule MX checks, pause new addresses after two confirmed failures and receive Telegram alerts on failure and recovery. Existing inboxes continue receiving mail. See the [changelog](CHANGELOG_EN.md#main).

## Live Demo

Try it now → [https://shotmail.pages.dev/](https://shotmail.pages.dev/)

Dev/backup site → [https://cloudflare-temp-email-4up.pages.dev/](https://cloudflare-temp-email-4up.pages.dev/)

<details>
<summary>Service Status Monitoring (Click to expand/collapse)</summary>

|                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Backend](https://temp-mail.cyrusocean798.workers.dev/) | [![Deploy Backend](https://github.com/CZUtwit/shotmail/actions/workflows/backend_deploy.yaml/badge.svg)](https://github.com/CZUtwit/shotmail/actions/workflows/backend_deploy.yaml) |
| [Frontend](https://shotmail.pages.dev/) | Cloudflare Pages (production site); dev/backup site: [cloudflare-temp-email-4up.pages.dev](https://cloudflare-temp-email-4up.pages.dev/) |

</details>

<details>
<summary>Star History (Click to expand/collapse)</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=CZUtwit/shotmail&type=Date&theme=dark" />
  <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=CZUtwit/shotmail&type=Date" />
  <img alt="Star History Chart" src="https://star-history.dera.page/svg?repos=CZUtwit/shotmail&type=Date" />
</picture>

</details>

<details open>
<summary>Table of Contents (Click to expand/collapse)</summary>

- [ShotMail - Free Temporary Email Service](#shotmail---free-temporary-email-service)
  - [Deployment Documentation - Quick Start](#deployment-documentation---quick-start)
  - [Changelog](#changelog)
  - [Live Demo](#live-demo)
  - [Core Features](#core-features)
    - [Email Processing](#email-processing)
    - [User Management](#user-management)
    - [Admin Features](#admin-features)
    - [Multi-language \& Interface](#multi-language--interface)
    - [Integration \& Extensions](#integration--extensions)
  - [Technical Architecture](#technical-architecture)
    - [System Architecture](#system-architecture)
    - [Tech Stack](#tech-stack)
    - [Main Components](#main-components)
  - [Join the Community](#join-the-community)

</details>

## Core Features

<details open>
<summary>Core Features Details (Click to expand/collapse)</summary>

### Email Processing

- [x] Use `rust wasm` to parse emails, with fast parsing speed. Almost all emails can be parsed. Even emails that Node.js parsing modules fail to parse can be successfully parsed by rust wasm
- [x] **AI Email Recognition** - Use Cloudflare Workers AI to automatically extract verification codes, authentication links, service links and other important information from emails
- [x] Support optional random second-level subdomain mailbox creation for selected base domains
- [x] Support sending emails with `DKIM` verification
- [x] Support multiple sending methods such as `SMTP` and `Resend`
- [x] Add attachment viewing feature with support for displaying attachment images
- [x] Support S3 attachment storage and deletion
- [x] Spam detection and blacklist/whitelist configuration
- [x] Email forwarding feature with global forwarding address support

### User Management

- [x] Account-bound unlock codes with read-only GitHub Star verification, email delivery and permanent status in the user center
- [x] Use `credentials` to log in to previously used mailboxes
- [x] Add complete user registration and login functionality. Users can bind email addresses and automatically obtain email JWT credentials to switch between different mailboxes after binding
- [x] Support `OAuth2` third-party login (Github, Authentik, etc.)
- [x] Support `Passkey` passwordless login
- [x] User role management with support for multi-role domain and prefix configuration
- [x] User inbox viewing with address and keyword filtering support

### Admin Features

- [x] [Optional creation blocks](vitepress-docs/docs/en/guide/feature/admin.md) for bulk requests by IP or Telegram user, with adjustable thresholds, cross-page search, a live expiry countdown and manual release. [Desktop](assets/creation-guard/desktop.png) · [Mobile](assets/creation-guard/mobile.png) · [Motion demo](assets/creation-guard/demo.mp4)
- [x] Complete admin console
- [x] Create mailboxes without prefix in `admin` backend
- [x] Admin user management page with user address viewing feature
- [x] Scheduled cleanup function with support for multiple cleanup strategies
- [x] Get mailboxes with custom names, `admin` can configure blacklist
- [x] Add access password for use as a private site

### Multi-language & Interface

- [x] Both frontend and backend support multi-language
- [x] Modern UI design with responsive layout
- [x] Google Ads integration support
- [x] Use shadow DOM to prevent style pollution
- [x] Support URL JWT parameter auto-login

### Integration & Extensions

- [x] Complete `Telegram Bot` support, `Telegram` push notifications, and Telegram Bot mini app
- [x] Add `SMTP proxy server` supporting `SMTP` for sending emails and `IMAP` for viewing emails
- [x] Webhook support and message push integration
- [x] Support `CF Turnstile` CAPTCHA verification
- [x] Rate limiting configuration to prevent abuse
- [x] **Agent-friendly**: AI agents can consume a mailbox directly via API, see [docs](vitepress-docs/docs/en/guide/feature/agent-email.md)
- [x] Community mobile admin client: [CloudMail](https://github.com/Lur1N77777/CloudMail) is built with Expo / React Native for this project's compatible API, providing an Android admin console, address management, inbox/sent/unknown mail, quick verification-code copy, OLED black theme, and local grouping.

</details>

## Technical Architecture

<details>
<summary>Technical Architecture Details (Click to expand/collapse)</summary>

### System Architecture

- **Database**: Cloudflare D1 as the main database
- **Frontend Deployment**: Deploy frontend using Cloudflare Pages
- **Backend Deployment**: Deploy backend using Cloudflare Workers
- **Email Routing**: Use Cloudflare Email Routing

### Tech Stack

- **Frontend**: Vue 3 + Vite + TypeScript
- **Backend**: TypeScript + Cloudflare Workers
- **Email Parsing**: Rust WASM (mail-parser-wasm)
- **Database**: Cloudflare D1 (SQLite)
- **Storage**: Cloudflare KV + R2 (optional S3)
- **Proxy Service**: Python SMTP/IMAP Proxy Server

### Main Components

- **Worker**: Core backend service
- **Frontend**: Vue 3 user interface
- **Mail Parser WASM**: Rust email parsing module
- **SMTP Proxy Server**: Python email proxy service
- **Pages Functions**: Cloudflare Pages middleware
- **Documentation**: VitePress documentation site

</details>

### Important Notes

- When adding domain records in Resend, if your DNS provider is hosting your 3rd level domain a.b.com, please remove the 2nd level domain prefix b from the default name generated by Resend, otherwise it will add a.b.b.com, causing verification to fail. After adding the record, you can verify it using:
```bash
nslookup -qt="mx" a.b.com 1.1.1.1
```

## Join the Community

- [Telegram Community](https://t.me/dawn_shotmail)
