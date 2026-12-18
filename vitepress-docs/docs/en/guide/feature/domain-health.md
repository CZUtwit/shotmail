# Domain health and abuse prevention

In v1.1.0, open **Admin Console → Domain health** to view domain status and delivery limits. No database migration is required. Scheduled checks, automatic pauses, alerts and limits are off by default.

## Check your domains

1. Configure your receiving domains in `DOMAINS`. Click **Check MX** to query their records through Cloudflare DNS over HTTPS. Each run selects up to 20 domains, oldest checks first, in groups of four with a four-second timeout per query.
2. Review the MX hosts, last check and mail retained in the last 24 hours. Counts cover exact recipient domains in `raw_mails`. Subdomains and deleted messages, including originals deleted after forwarding, are excluded. Valid MX records alone cannot confirm mail delivery. Send a test message to check routing.
3. Select **Pause manually** and save to stop new addresses on a domain and its subdomains. This applies to user, admin, redemption and Telegram creation flows. Existing mailboxes can still sign in and receive mail.
4. For scheduled checks, configure a Worker Cron Trigger and enable **Check MX on Worker cron triggers**. Both manual and scheduled runs update the status. Automatic pauses require two consecutive results indicating NXDOMAIN, missing MX or Null MX. Timeouts, resolver errors and truncated replies break the failure streak. An existing automatic pause persists until a valid MX result. Manual pauses must be cleared manually.

This Wrangler example runs every 15 minutes. Review existing schedules first. Each trigger also runs any configured address expiry and mail cleanup tasks.

```toml
[triggers]
crons = ["*/15 * * * *"]
```

To receive Telegram alerts, configure `TELEGRAM_BOT_TOKEN` on the Worker and enter a numeric chat ID where the bot may send messages. Group IDs can be negative. Alerts are sent on confirmed failure and recovery. This destination is independent of the announcements group. Leave it blank to disable alerts. Delivery failures do not roll back a check and are not retried automatically.

## Set limits

Use integers from 0 to 1,000,000. Zero disables the corresponding limit. Review normal traffic before enabling limits, especially for shared IPs or bursts of verification messages.

| Setting | What counts |
| --- | --- |
| Creation requests per IP per minute or UTC day | `/api/new_address` and `/user_api/random_address` share counters based on Cloudflare's `CF-Connecting-IP`. Requests count after preliminary checks even if creation subsequently fails. Requests blocked by the minute limit do not consume daily quota. |
| Deliveries per inbox per minute | Delivery attempts after recipient validation, including internal forwarding to that inbox. |
| Storage per inbox in MiB | Stored message bytes, including plaintext and gzip. Deleting messages frees space. Indexes and external attachments are excluded. |

Counters reset on minute boundaries or at midnight UTC. With IP limits enabled, missing client IPs return `403`. Excess requests return `429` with `Retry-After` in seconds. The console shows the number of IPs or inboxes over each limit in the current window. Enter an IP to clear both creation counters for it. Existing Turnstile checks, access lists and role limits remain independent.

::: warning
Mail over a delivery or storage limit is permanently rejected. No forwarding, notifications or automatic retries follow. Storage checks sum the bytes in each inbox, which increases D1 reads for large inboxes.
:::

Configuration, snapshots and counters use the existing D1 `settings` table. Counter keys are derived from a server secret and the IP or address. Rotating the secret resets those counters. Configure a Cron Trigger to remove expired counters. Without a trigger, limits still reset on time, but old records remain in D1.

## Admin API

These routes use the existing [Admin Console authentication](./admin.md).

| Method and path | Purpose |
| --- | --- |
| `GET /admin/domain_health` | Returns `settings`, `domains`, `telegramConfigured` and current `overLimit` counts. Check times use epoch milliseconds. The latest mail timestamp is UTC. |
| `POST /admin/domain_health/settings` | Submit the full settings object. Read the current values first. Only domains from `DOMAINS` can be paused. |
| `POST /admin/domain_health/check` | Run a batch with no request body. Returns `checked` and `alertFailed`. |
| `POST /admin/domain_health/reset_ip` | Submit `{"ip":"192.0.2.1"}` to clear that IP's current creation counters. |

The default settings are shown below.

```json
{
  "scheduled": false,
  "autoPause": false,
  "pausedDomains": [],
  "telegramChatId": "",
  "createPerMinute": 0,
  "createPerDay": 0,
  "receivePerMinute": 0,
  "storageMiB": 0
}
```

Public `GET /open_api/settings` keeps the full `domains` and `domainLabels` lists and adds `pausedDomains`. Clients should exclude paused domains and their subdomains from creation options. The server also checks availability at creation time.
