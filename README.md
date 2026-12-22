<!-- markdownlint-disable-file MD033 MD045 -->
# ShotMail（闪邮箱）

<p align="center">
  <img src="assets/shotmail-logo.png" alt="ShotMail 闪邮箱" width="260">
</p>

ShotMail（闪邮箱）是一款可在 Cloudflare 上自托管的开源临时邮箱。选择域名生成地址，注册网站或测试应用时就能在独立收件箱查看邮件、一键复制验证码，无需提供常用邮箱。

项目由 dawn 独立维护，基于 Dream Hunter 的 MIT 开源项目演进而来。

<p align="center">
  <a href="README.md">中文文档</a> |
  <a href="README_EN.md">English Document</a> |
  <a href="README_JA.md">日本語ドキュメント</a>
</p>

> 本项目仅供学习和个人用途，请勿将其用于任何违法行为，否则后果自负。

[在线体验](https://shotmail.pages.dev/) · [部署指南](https://shotmail-study.pages.dev/zh/guide/quick-start) · [开发日志](CHANGELOG.md) · [Telegram 社区](https://t.me/dawn_shotmail)

- **管理域名** — 检查 MX，暂停异常域名的新地址分配，按 IP 限制创建频率，按邮箱控制收信量和容量。
- **管理多个邮箱** — 登录后可一键生成并绑定随机地址，也可为邮箱设置独立密码。
- **兑换权益** — 可用兑换码获取角色、发信额度或专属邮箱。可选的账号解限码只解除邮箱数量上限，保留 IP 限速。
- **复制验证码** — 本地规则在 Worker 中识别验证码，无需调用 AI 模型。可选 Workers AI 提取认证链接。
- **设置有效期** — 启用 `ENABLE_ADDRESS_EXPIRY` 后，可为地址指定期限。到期立即拒收，定时任务分批清理。
- **接收通知** — 通过 Telegram 或 Webhook 接收邮件提醒。独立通告机器人支持订阅、群组发布和入群验证。
- **接入其他工具** — 提供 [Agent 邮箱 API](vitepress-docs/docs/zh/guide/feature/agent-email.md)、SMTP/IMAP 代理和社区 Android 客户端 [CloudMail](https://github.com/Lur1N77777/CloudMail)。

## 部署文档 - 快速开始

[部署文档](https://shotmail-study.pages.dev) | [Github Action 部署文档](https://shotmail-study.pages.dev/zh/guide/actions/github-action.html)

<a href="https://shotmail-study.pages.dev/zh/guide/actions/github-action.html">
  <img src="https://deploy.workers.cloudflare.com/button" alt="Deploy to Cloudflare Workers" height="32">
</a>

## 更新日志

**开发中** · [首页动效](assets/home-motion.mp4)支持暂停滚动和减少动态效果。后台可按 IP 或 Telegram 用户搜索[自动封禁记录](assets/creation-guard/demo.mp4)，查看剩余时间并提前解封。自动拉黑默认关闭。

**v1.4.0** · 输入关键词可即时筛选当前页，按回车搜索收件箱所有页面。开启已读状态后，可叠加「仅未读」并批量标为已读。用户中心在手机和平板上改用邮箱卡片，点「更多」可查看凭证、转移或解绑。

添加邮箱时，右侧会显示凭证说明、密码提示或新地址预览。手机上先显示表单。页签支持方向键切换，动效遵循系统的「减少动态效果」设置。

<p align="center">
  <a href="assets/v1.4.0/mailboxes.png"><img src="assets/v1.4.0/mailboxes.png" width="74%" alt="桌面邮箱管理"></a>
  <a href="assets/v1.4.0/mailboxes-mobile.png"><img src="assets/v1.4.0/mailboxes-mobile.png" width="23%" alt="手机邮箱卡片"></a>
</p>

[动效演示](assets/v1.4.0/setup-demo.mp4) · [桌面添加邮箱](assets/v1.4.0/setup.png) · [手机添加邮箱](assets/v1.4.0/setup-mobile.png) · [收件箱](assets/v1.4.0/inbox.png) · [首页功能区](assets/v1.4.0/features.png) · [邮件 API](vitepress-docs/docs/zh/guide/feature/mail-api.md)

**v1.3.0** · 新增绑定登录账号的邮箱解限码。站点启用后，可在用户中心授权验证 GitHub Star，验证通过后兑换码只发到当前登录邮箱。15 分钟内兑换即可永久解除该账号的邮箱数量上限。IP 防刷、域名限制、验证码和收发信规则继续生效。

该功能默认关闭。升级时请先迁移数据库至 `v0.0.12`，并阅读[配置指南和 GitHub 政策提示](vitepress-docs/docs/zh/guide/feature/redeem-code.md)。[桌面兑换页](assets/v1.3.0/redeem.png) · [手机兑换页](assets/v1.3.0/redeem-mobile.png) · [开发日志](CHANGELOG.md#main)

管理后台沿用浅黄底和黑色文字。电脑端用侧栏切换功能，邮件列表和阅读区并排显示。手机端把每个邮箱排成一张卡片，可直接查看收件箱、发件箱或批量管理邮箱。

<p align="center">
  <a href="assets/v1.3.0/admin.png"><img src="assets/v1.3.0/admin.png" width="74%" alt="桌面端邮箱管理"></a>
  <a href="assets/v1.3.0/admin-mobile.png"><img src="assets/v1.3.0/admin-mobile.png" width="23%" alt="手机端邮箱卡片"></a>
</p>

[邮件阅读](assets/v1.3.0/reader.png) · [手机阅读](assets/v1.3.0/reader-mobile.png) · [域名健康](assets/v1.3.0/domain-health.png) · [手机端域名健康](assets/v1.3.0/domain-health-mobile.png)

**v1.2.0** · 首页重新排列登录和创建入口，手机端支持多选下载和删除。收件箱可按发件人、主题或正文筛选当前页，阅读时可直接看到附件数量。[开发日志](CHANGELOG.md#main)

<p align="center">
  <a href="assets/v1.2.0/home.png"><img src="assets/v1.2.0/home.png" width="76%" alt="闪邮箱首页"></a>
  <a href="assets/v1.2.0/mobile.png"><img src="assets/v1.2.0/mobile.png" width="20%" alt="手机收件箱"></a>
</p>

[桌面阅读页](assets/v1.2.0/inbox.png) · [手机多选](assets/v1.2.0/select.png)

**v1.1.0** · 新增 [域名健康与防滥用](vitepress-docs/docs/zh/guide/feature/domain-health.md)。管理员可定时检查 MX，连续两次异常后自动暂停创建，恢复时通过 Telegram 接收通知。已有邮箱仍可收信。详见 [开发日志](CHANGELOG.md#main)。

## 在线体验

立即体验 → [https://shotmail.pages.dev/](https://shotmail.pages.dev/)

开发/备用站点 → [https://cloudflare-temp-email-4up.pages.dev/](https://cloudflare-temp-email-4up.pages.dev/)

<details>
<summary>服务状态监控（点击收缩/展开）</summary>

|                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Backend](https://temp-mail.cyrusocean798.workers.dev/) | [![Deploy Backend](https://github.com/CZUtwit/shotmail/actions/workflows/backend_deploy.yaml/badge.svg)](https://github.com/CZUtwit/shotmail/actions/workflows/backend_deploy.yaml) |
| [Frontend](https://shotmail.pages.dev/) | Cloudflare Pages（生产站点）；开发/备用站点：[cloudflare-temp-email-4up.pages.dev](https://cloudflare-temp-email-4up.pages.dev/) |

</details>

<details>
<summary>Star History（点击收缩/展开）</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=CZUtwit/shotmail&type=Date&theme=dark" />
  <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=CZUtwit/shotmail&type=Date" />
  <img alt="Star History Chart" src="https://star-history.dera.page/svg?repos=CZUtwit/shotmail&type=Date" />
</picture>

</details>

<details open>
<summary>目录（点击收缩/展开）</summary>

- [ShotMail（闪邮箱）](#shotmail闪邮箱)
  - [部署文档 - 快速开始](#部署文档---快速开始)
  - [更新日志](#更新日志)
  - [在线体验](#在线体验)
  - [核心功能](#核心功能)
    - [邮件处理](#邮件处理)
    - [用户管理](#用户管理)
    - [管理功能](#管理功能)
    - [多语言与界面](#多语言与界面)
    - [集成与扩展](#集成与扩展)
  - [技术架构](#技术架构)
    - [系统架构](#系统架构)
    - [技术栈](#技术栈)
    - [主要组件](#主要组件)
  - [加入社区](#加入社区)

</details>

## 核心功能

<details open>
<summary>核心功能详情（点击收缩/展开）</summary>

### 邮件处理

- [x] 使用 PostalMime 解析来信，可选 Rust WASM 解析器
- [x] 支持本地规则提取验证码，可选 Cloudflare Workers AI 提取认证链接等信息
- [x] 支持为指定基础域名创建随机二级域名邮箱地址，更适合收件隔离场景
- [x] 支持发送邮件，支持 `DKIM` 验证
- [x] 支持 `SMTP` 和 `Resend` 等多种发送方式 
- [x] 增加查看 `附件` 功能，支持附件图片显示
- [x] 支持 S3 附件存储和删除功能
- [x] 垃圾邮件检测和黑白名单配置
- [x] 邮件转发功能，支持全局转发地址

### 用户管理

- [x] 账号专属解限码，支持 GitHub Star 只读验证和登录邮箱收码，用户中心显示永久解限状态
- [x] 使用 `凭证` 重新登录之前的邮箱
- [x] 添加完整的用户注册登录功能，可绑定邮箱地址，绑定后可自动获取邮箱JWT凭证切换不同邮箱
- [x] 支持 `OAuth2` 第三方登录（Github、Authentik 等）
- [x] 支持 `Passkey` 无密码登录
- [x] 用户角色管理，支持多角色域名和前缀配置
- [x] 用户收件箱查看，支持地址和关键词过滤
- [x] 用户中心一键生成临时邮箱（`POST /user_api/random_address`），并发请求不超地址上限
- [x] 地址过期开关 `ENABLE_ADDRESS_EXPIRY`：创建时可设 `expiresAt`，到期拒收，启用 cron 后分批清理（需数据库 v0.0.11）

### 管理功能

- [x] [批量申请自动拉黑](vitepress-docs/docs/zh/guide/feature/admin.md)（默认关闭）：按 IP 或 Telegram 用户临时暂停创建。管理员可调整阈值和时长、跨页搜索封禁记录、查看解封倒计时并提前解封。 [电脑端](assets/creation-guard/desktop.png) · [手机端](assets/creation-guard/mobile.png) · [动效演示](assets/creation-guard/demo.mp4)
- [x] 完整的 admin 控制台
- [x] `admin` 后台创建无前缀邮箱
- [x] admin 用户管理页面，增加用户地址查看功能
- [x] 定时清理功能，支持多种清理策略
- [x] 获取自定义名字的邮箱，`admin` 可配置黑名单
- [x] 增加访问密码，可作为私人站点

### 多语言与界面

- [x] 前后台均支持多语言
- [x] 浅色新粗野主义界面，支持桌面分栏阅读、手机邮箱卡片、首页三步引导和精简页脚
- [x] 支持 Google Ads 集成
- [x] 使用 shadow DOM 防止样式污染
- [x] 支持 URL JWT 参数自动登录

### 集成与扩展

- [x] 完整的 `Telegram Bot` 支持，以及 `Telegram` 推送，Telegram Bot 小程序
- [x] Telegram 群组人机验证（入群申请算术题验证）与群组广告自动清理
- [x] 添加 `SMTP proxy server`，支持 `SMTP` 发送邮件，`IMAP` 查看邮件
- [x] Webhook 支持，消息推送集成
- [x] 支持 `CF Turnstile` 人机验证
- [x] 限流配置，防止滥用
- [x] **Agent 友好**：AI agent 可通过 API 直接消费邮箱，详见 [文档](vitepress-docs/docs/zh/guide/feature/agent-email.md)
- [x] 社区移动端管理客户端：[CloudMail](https://github.com/Lur1N77777/CloudMail) 基于 Expo / React Native，面向本项目兼容 API，提供 Android 管理员后台、地址管理、收件/发件/未知邮件、验证码快捷复制、OLED 黑主题和本地分组。

</details>

## 技术架构

<details>
<summary>技术架构详情（点击收缩/展开）</summary>

### 系统架构

- **数据库**: Cloudflare D1 作为主数据库
- **前端部署**: 使用 Cloudflare Pages 部署前端
- **后端部署**: 使用 Cloudflare Workers 部署后端
- **邮件转发**: 使用 Cloudflare Email Routing

### 技术栈

- **前端**: Vue 3 + Vite + TypeScript
- **后端**: TypeScript + Cloudflare Workers
- **邮件解析**: Rust WASM (mail-parser-wasm)
- **数据库**: Cloudflare D1 (SQLite)
- **存储**: Cloudflare KV + R2 (可选 S3)
- **代理服务**: Python SMTP/IMAP Proxy Server

### 主要组件

- **Worker**: 核心后端服务
- **Frontend**: Vue 3 用户界面
- **Mail Parser WASM**: Rust 邮件解析模块
- **SMTP Proxy Server**: Python 邮件代理服务
- **Pages Functions**: Cloudflare Pages 中间件
- **Documentation**: VitePress 文档站点

</details>

### 提醒

- 在Resend添加域名记录时，如果您域名解析服务商正在托管您的3级域名a.b.com，请删除Resend生成的默认name中二级域名前缀b，否则将会添加a.b.b.com，导致验证失败。添加记录后，可通过
```bash
nslookup -qt="mx" a.b.com 1.1.1.1
```
进行验证。 

## 加入社区

- [Telegram 社区](https://t.me/dawn_shotmail)
