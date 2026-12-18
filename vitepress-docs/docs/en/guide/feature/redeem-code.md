# Redemption Codes

Set `ENABLE_REDEEM_CODE = true` to enable the standalone `/redeem` page for code validation and benefit fulfillment. Payment, orders and inventory stay outside this project. Codes generated in Admin can be exported to an external sales platform. When disabled, the page entry, Admin menu, and related APIs are unavailable.

Optionally set `REDEEM_CODE_URL` to the external page where users obtain codes. The redemption page hides this link when the variable is unset.

## Database

Run the database migration from the Admin database page after upgrading. The migration files and `db/schema.sql` are the source of truth for the table structure.

When Admin creates codes, the Worker uses `crypto.randomUUID()` to generate UUID v4 codes without a fixed prefix. `code` stores the case-sensitive plaintext redemption code so Admin exports can contain usable codes. `redeem_type` selects the business handler, and `value` is a plain string parsed by that handler. The system maintains `redeemed`, `result`, and the redemption timestamp. `result` stores the JSON redemption result encrypted with AES-256-GCM using a key derived from `JWT_SECRET`. Every code requires a future `expires_at`; redemption and result retrieval stop after it expires. Changing `JWT_SECRET` invalidates both existing address credentials and stored redemption results.

The external platform only sells and distributes codes exported from Admin. This project does not handle payment, orders, or inventory.

## Account-bound unlock codes (v1.3.0)

Disabled by default. Once signed in to ShotMail, choose **Get an address unlock code** in the user center. Users manually star `CZUtwit/shotmail` on GitHub and return to **Verify Star & email code**. The Worker reads the authorized GitHub ID and checks the Star for this repository. Only the signed-in account’s email receives the code. Paste the entire `SM-` code and choose **Activate unlimited addresses**.

::: warning GitHub policy
Tying permanent benefits to Stars can raise concerns under [section 4 of the GitHub Acceptable Use Policies](https://docs.github.com/en/site-policy/acceptable-use-policies/github-acceptable-use-policies#4-spam-and-inauthentic-activity-on-github) on inauthentic engagement. Review the policies before enabling this option. ShotMail never stars a repository on anyone’s behalf or requests repository write permissions.
:::

### Setup and upgrade

1. Update the Worker and frontend. Run the Admin database migration to `v0.0.12` and confirm that `star_rewards` exists. The standalone table definition is in `db/2026-12-18-star-rewards.sql`. New installations can initialize directly.
2. Enable user accounts. Once the OAuth variables below are configured, set **Sender for unlock codes and verification mail** (`verifyMailSender`) in Admin user settings. Registration email verification can remain off. Configure [outbound mail](../config-send-mail.md) for delivery to user inboxes. Check the sender domain, balance and sending limits.
3. Create a dedicated OAuth App in GitHub Developer settings. Set the Authorization callback URL to the frontend’s `https://mail.example.com/redeem` using your actual domain. Omit language prefixes, query parameters and trailing slashes. Local development also supports HTTP on `localhost` and `127.0.0.1`.
4. Store `STAR_GITHUB_CLIENT_SECRET` as a Worker secret, for example with `pnpm exec wrangler secret put STAR_GITHUB_CLIENT_SECRET` in `worker/`. Keep it out of the repository and all `VITE_*` variables. Set the Worker variables below, replace the examples and redeploy.

```toml
ENABLE_REDEEM_CODE = true
ENABLE_STAR_REWARD = true
STAR_GITHUB_CLIENT_ID = "your-oauth-app-client-id"
STAR_GITHUB_REDIRECT_URI = "https://mail.example.com/redeem"
```

### Delivery and redemption rules

- OAuth uses PKCE and an account-bound, single-use `state` valid for 10 minutes. Only a confirmed GitHub Star triggers delivery. Cancellation, failed verification and GitHub outages stop the request.
- One GitHub ID can be associated with one ShotMail account at a time. An unredeemed reservation can be reassigned after expiration. Resends require fresh verification and a 60-second interval. Codes are single-use and expire after 15 minutes. Requesting a replacement invalidates the previous code. A failed send leaves no usable new code.
- D1 stores the numeric GitHub ID, expiry and redemption timestamps, and only hashes of OAuth state and the emailed code. The GitHub access token stays in the verification request. The message is excluded from Sent, and Admin exports never include these codes.
- Redemption permanently lifts the account’s default and role-specific address count limits for creation where checked, random creation, binding and incoming transfers. Roles, prefixes, IP limits, Turnstile, domain pauses, address expiry and mail controls remain unchanged. No further Star check is required. Disabling the feature stops issuance and redemption while preserving existing grants. Deleting the account removes the association.

## Benefits for Admin-issued codes

### Role benefits

```text
redeem_type = role
value = vip
```

The role must exist in `USER_ROLES` and cannot equal `ADMIN_USER_ROLE`. Redemption applies all prefix, domain, address-count, and sending privileges configured for that role. Configure a role with `prefix: ""` for permanent prefix-free addresses.

Redemption refuses to overwrite an existing role that differs from both the default and target roles, leaving the code unused. This check also applies to concurrent redemptions of different roles. When signed-in users redeem for themselves, the page refreshes their role configuration and access token.

### Sending credits

```text
redeem_type = send_balance
value = 100
```

This adds to `address_sender.balance` for the target address entered on the redemption page. Mailboxes without a sender record first receive `DEFAULT_SEND_BALANCE`, then the redeemed credits; existing records do not receive default credits again. Credits belong to an email address. Redemption does not re-enable an address disabled by an administrator.

### Custom mailbox

```text
redeem_type = address_prefix_once
value = vip
```

`value` accepts lowercase letters and digits, or it may be empty, and must leave at least one character under `MAX_ADDRESS_LEN` for user input. The redemption module prepends it directly to the user's input, then creates the address with the system prefix disabled; the configured address-name regex and block list still apply. An empty value therefore creates a prefix-free address. The first redemption creates an address and writes the complete response to `result` in encrypted form. The page only displays the address and credential; it does not switch to or bind the mailbox automatically. Further redemptions before expiry return the same complete result. If temporary-address cleanup removes its row, the result is no longer available and the system does not recreate the address.

## Admin

The Admin redemption-code page filters by one type at a time and shows type-specific business columns. Batch generation and export both use the currently selected type. Codes in one batch share their benefit value, enabled state, and expiry, with a limit of 500 UUID v4 codes per batch. After generation, the page downloads a CSV containing only that batch.

CSV export is also limited to one type per operation and contains usable plaintext codes. The export dialog requires a row limit, capped at 10,000.

## API

| Endpoint | Purpose |
| --- | --- |
| `POST /redeem_api/query` | Query a code's type, value, and status |
| `POST /redeem_api/result` | Retrieve the result of an unexpired redeemed code |
| `POST /redeem_api/redeem` | Create an address, update a role, or add sending credits |

The `/redeem_api/*` endpoints above accept Admin-issued codes as credentials without mailbox, user or Admin authentication. A configured site-access password still takes priority. The endpoints also use IP rate limiting and access controls. Role and credit business writes are atomically consumed once. The first successful special-address request fixes its complete result, which remains retrievable until expiry.

### Account-bound code API

These JSON requests require the signed-in account’s `x-user-token`. Site passwords and IP rate limits apply. Read `enableStarReward` from `GET /open_api/settings` to show the entry and `unlimited_addresses` from `GET /user_api/settings` for the permanent grant.

| Endpoint | Request and response |
| --- | --- |
| `POST /user_api/star_reward/start` | Send `{}` to get the GitHub authorization `url`. Retain `state` and navigate in the same tab. |
| `POST /user_api/star_reward/verify` | Send the callback `code` and `state`. Returns `success`, `expiresIn` and `retryAfter` in seconds. The response excludes the redemption code. |
| `POST /user_api/star_reward/redeem` | Send the emailed `code`. Returns `success` and `unlimited_addresses`. The caller cannot select another account or recipient. |

## Adding benefit types

To add a benefit, register a new `redeem_type` handler with strict `value` validation, a safe preview, and its business logic. The `redeem_codes` table does not need to change.
