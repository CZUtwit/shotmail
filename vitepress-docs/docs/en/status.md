# Service Status

Status of the official ShotMail demo deployment:

| Service | Status |
| ------- | ------ |
| [Backend Worker](https://temp-mail.cyrusocean798.workers.dev/) | [![Deploy Backend](https://github.com/CZUtwit/shotmail/actions/workflows/backend_deploy.yaml/badge.svg)](https://github.com/CZUtwit/shotmail/actions/workflows/backend_deploy.yaml) |
| [Frontend](https://shotmail.pages.dev/) | Cloudflare Pages production site |
| [Dev / backup site](https://cloudflare-temp-email-4up.pages.dev/) | Cloudflare Pages backup deployment |

Backend health check: open the backend URL — an `OK` response means the Worker is running; version info is available at `/open_api/settings`.

Feedback: [GitHub Issues](https://github.com/CZUtwit/shotmail/issues) or the [Telegram community](https://t.me/dawn_shotmail).
