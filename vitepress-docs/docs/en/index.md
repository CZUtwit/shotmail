---
# https://vitepress.dev/reference/default-theme-home-page
layout: home

hero:
  name: "ShotMail"
  tagline: "Use a separate address for signups and copy verification codes from the inbox. Host multiple domains on Cloudflare."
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
  - title: Receive mail on your own domains
    details: Deploy on Cloudflare and generate a separate address for each site or test environment.
  - title: Copy codes from the inbox
    details: Local rules extract verification codes on the Worker. Optionally use Workers AI to identify authentication links.
  - title: Set an address lifetime
    details: With expiry enabled, addresses reject new mail at their deadline. Scheduled jobs remove expired data in batches.
  - title: Receive Telegram notifications
    details: Link a mailbox for new mail alerts. Admins can announce updates to subscribers or a selected group and check delivery results.
  - title: Manage mail and attachments
    details: Search by keyword, view or download attachments, and optionally store them in S3.
  - title: Connect apps and email clients
    details: Integrate with the API or webhooks, or run the SMTP/IMAP proxy for an email client.
---
