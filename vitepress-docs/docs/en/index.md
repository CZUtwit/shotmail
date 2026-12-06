---
# https://vitepress.dev/reference/default-theme-home-page
layout: home

hero:
  name: "ShotMail"
  tagline: "Free temporary email: multi-domain receiving, one-click code extraction, Telegram push — zero-cost on Cloudflare"
  actions:
    - theme: brand
      text: Try it now
      link: https://shotmail.pages.dev/
    - theme: alt
      text: CLI Deployment
      link: /en/guide/quick-start
    - theme: alt
      text: Deploy via UI
      link: /en/guide/quick-start
    - theme: alt
      text: Deploy via Github Actions
      link: /en/guide/quick-start

features:
  - title: Private deployment with only a domain name, free hosting on CloudFlare, no server required
    details: Support password login for mailboxes, user registration, access password for private sites, attachment support.
  - title: Email parsing using Rust WASM
    details: Parse emails with Rust WASM, support various RFC email standards, support attachments, extremely fast
  - title: AI mail extraction
    details: Cloudflare Workers AI extracts verification codes and auth links automatically, one-click copy in the inbox
  - title: Telegram Bot and Webhook support
    details: Forward emails to Telegram or webhook, Telegram Bot supports mailbox binding, view emails, Telegram Mini App, plus group join verification and ad cleanup
  - title: One-click addresses and expiry
    details: Signed-in users generate a random address bound to their account in one click; optional address expiry with automatic cleanup
  - title: Send emails (UI/API/SMTP)
    details: Send txt or html emails via domain mailboxes, DKIM signature support, send via UI/API/SMTP
---
