# 服务状态

ShotMail 官方演示站的服务状态：

| 服务 | 状态 |
| ---- | ---- |
| [后端 Worker](https://temp-mail.cyrusocean798.workers.dev/) | [![Deploy Backend](https://github.com/CZUtwit/shotmail/actions/workflows/backend_deploy.yaml/badge.svg)](https://github.com/CZUtwit/shotmail/actions/workflows/backend_deploy.yaml) |
| [前端站点](https://shotmail.pages.dev/) | Cloudflare Pages 生产站点 |
| [开发/备用站点](https://cloudflare-temp-email-4up.pages.dev/) | Cloudflare Pages 备用部署 |

后端接口健康检查：打开后端地址，返回 `OK` 即表示 Worker 正常运行；版本信息可通过 `/open_api/settings` 查看。

问题反馈：[GitHub Issues](https://github.com/CZUtwit/shotmail/issues) 或 [Telegram 社区](https://t.me/dawn_shotmail)。
