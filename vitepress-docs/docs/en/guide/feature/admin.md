# Admin Console

Use [domain health and abuse prevention](./domain-health.md) to review MX and recent mail, configure alerts, pause new addresses and manage limits.

> [!NOTE]
> You need to configure `ADMIN_PASSWORDS` or `ADMIN_USER_ROLE` to access the admin console
> Admin role configuration: if the user role equals ADMIN_USER_ROLE, they can access the admin console

After deploying the frontend application, click the upper-left logo 5 times or visit the `/admin` path to enter the Admin Console.

You need to configure `ADMIN_PASSWORDS` in the backend or ensure the current user role is `ADMIN_USER_ROLE`, otherwise access to the console will be denied.

## Batch Mailbox Creation and Login Link Export

In **Admin Console → Mailbox Management → Create Email Address**, switch the creation mode from the default **Single creation** to **Batch creation**. Select the domain, prefix and optional random/custom subdomain, then enter a batch count from **1 to 100** (default 10) and click **Create batch**. Each mailbox receives a browser-generated random name. Single mode shows the name field; batch mode shows the count field. Both modes share the domain settings.

Creation runs sequentially and displays completed/requested progress. If a request fails, creation stops without retrying and preserves confirmed successes. An interrupted request may already have created a mailbox with an unknown outcome; check the mailbox list before starting another batch. Leaving the view stops further requests.

Click **Export CSV** to open the export dialog, choose a format, then click **Download CSV** to download UTF-8 CSV containing only `address` and `login_url`. Each link opens the created mailbox on this frontend. Successful rows accumulate across batches and remain when switching creation modes, until **Clear results** is clicked or you leave the view; they are kept only in memory. Mode switching, shared settings, export and clear are unavailable during creation.

- **Spreadsheet-safe CSV** (`mailbox-login-links.csv`): for Excel or Google Sheets. A cell that starts with `=`, `+`, `-`, `@`, tab or carriage return (for example an address from such a `PREFIX`) is written with a leading `'` so spreadsheets keep it as text. Programs reading this file see the `'` as part of the value.
- **Lossless CSV** (`mailbox-login-links-raw.csv`): for scripts and programs. Standard CSV quoting only, so a CSV parser returns the original addresses and login links unchanged. Do not open it in a spreadsheet if an address starts with one of the characters above.

Anyone holding a login link can access that mailbox. Treat the CSV as mailbox credentials and share it privately. Private deployments still require their existing site-access credentials; these are not included in the export.

## Admin Passwords vs User Accounts

`ADMIN_PASSWORDS` is the password for the Admin Console. It is not a site user account
and does not correspond to any mailbox. Logging in with an admin password grants access to
the console, but that login itself cannot receive mail.

Site user accounts are stored in the `users` table and use the user login flow. Whether a user can
receive mail depends on whether they created or bound a mailbox. Creating a normal user
whose account email is `admin@example.com` does not automatically grant admin permissions.

If you want a user account to access the Admin console, configure `ADMIN_USER_ROLE` and assign the
same role to that user in user management.

![admin](/feature/admin.png)

## Statistics

The Statistics page shows site-wide totals for received mail, mailboxes, users, and sent mail, plus active mailboxes and users over the last 7 and 30 days. Activity is based on each record's last update time.

Use the date picker to view trends for received and sent mail, mailbox creation, and user registrations. Charts count retained records by UTC date, and custom ranges can span up to 30 days.

## Mailbox List Sorting

**Admin Console → Mailbox Management → Mailboxes** supports column sorting. Click a column header to toggle ascending/descending order for:

- ID
- Email Address
- Created At
- Updated At
- Mail Count
- Send Count

When searching for email addresses, pagination automatically resets to page 1.

## If your website is for private access only, you can disable this check

`DISABLE_ADMIN_PASSWORD_CHECK = true`

## IP Blacklist / Whitelist

### Automatic blocks for bulk mailbox requests

Go to **Admin → Mailbox Management → IP Blacklist**, enable **Block bulk mailbox requests** and save. On small screens the tab is under **More**. This switch is off by default and independent of the manual blacklist.

| Setting | Initial value | Integer range |
| --- | --- | --- |
| Window | 10 minutes | 1–1440 |
| Request limit | 20 | 1–500 |
| Block duration | 60 minutes | 1–43200 |

With these values, request 21 in any rolling ten minutes blocks further creation for one hour. This measures frequency and cannot identify bots. Consider a higher limit for shared networks.

- Web creation, signed-in quick creation and first-time prefix redemption share the Cloudflare `CF-Connecting-IP` counter. When enabled, an invalid or missing IP returns 403. Forwarding headers are ignored. Strict allowlist matches bypass automatic IP blocks. Other quotas still apply.
- Telegram `/new` counts by sender ID so the webhook server never gets blocked. The Mini App checks both client IP and verified Telegram ID.
- Requests count after initial checks, including later name and domain failures. Blocked HTTP requests return 429 and `Retry-After` in seconds. Retries never extend the block. Admin creation, existing mailboxes and retrieving a previous redemption result are unaffected.
- Filter active blocks by IP or Telegram, or enter part of an IP address or user ID to search across pages. The list shows the match count, request count, expiry and time remaining. The countdown follows the server clock. The list refreshes on expiry and when you return to the tab. Select **Refresh** to check for new blocks.
- Confirm **Unblock** to release a single source. **Revert changes** restores only the saved automatic blocking rule. Disabling and saving requires confirmation before clearing all automatic blocks and counters. Manual lists remain intact.
- The existing D1 `settings` table stores counters under digest keys. Only triggered records include a readable IP or Telegram ID. Blocks expire without a cron trigger. Schedule the Worker to remove stale records, otherwise they may persist until the next request or deactivation. No new bindings or migration required.

**Admin API** uses existing admin authentication. Read `creationGuard` via `GET /admin/ip_blacklist/settings` and include it with the other settings in `POST /admin/ip_blacklist/settings`. Older clients can omit this field to preserve the current policy.

```json
{ "creationGuard": { "enabled": false, "windowMinutes": 10, "maxRequests": 20, "blockMinutes": 60 } }
```

- `GET /admin/ip_blacklist/blocks?source=ip&offset=0` lists active records. Valid sources are `all` (default), `ip` and `telegram`. Use a nonnegative integer for the zero-based `offset`.
- `POST /admin/ip_blacklist/blocks` accepts a JSON body such as `{"source":"ip","query":"2001:db8","offset":0}`. The query matches a literal substring of the displayed label, ignores case and accepts up to 64 characters. Keep IP addresses and user IDs out of URLs.
- Both endpoints return `results` (up to 20 entries), `total` (matching records), `hasMore` and `serverTime` (Unix seconds). Reset the offset to zero when changing filters.
- Send an entry’s `id` and `started` (Unix seconds) as JSON to `POST /admin/ip_blacklist/unblock`. The response includes a boolean `removed`.

### Manual access controls

Configure access control in Admin Console → **IP Blacklist Settings**. Applies to: create address, send mail, external send mail API, user registration, and verify code endpoints.

### IP Whitelist (Strict Mode)

When enabled, **only** whitelisted IPs can access protected endpoints; all others receive 403.

- Plain entries: exact match (no substring), e.g. `1.2.3.4`
- Regex entries: use anchored patterns, e.g. `^192\.168\.1\.\d+$`
- Whitelisted IPs skip blacklist checks
- If whitelist is enabled but the list is empty, the server ignores the switch (fail-open to prevent lockout)

### IP Blacklist

When enabled, matching IPs receive 403. Supports substring text matching or regex.

### ASN Organization Blacklist

Block by ISP/provider name, case-insensitive. Supports text or regex matching.

### Browser Fingerprint Blacklist

Block by `x-fingerprint` request header. Supports exact or regex matching.

### Daily Request Limit

Limit the maximum number of requests per IP per day (1–1,000,000). Exceeding the limit returns 429. Counter resets every 24 hours (UTC date boundary).
