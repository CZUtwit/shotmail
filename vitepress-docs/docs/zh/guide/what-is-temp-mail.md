# 临时邮箱简介

## ShotMail（闪邮箱）

ShotMail（闪邮箱）是独立开发的免费临时邮箱服务（当前版本 v1.0.0），基于 Dream Hunter 的开源项目（MIT 协议）演进而来，运行在 Cloudflare（Pages + Workers + D1/KV + Email Routing）上，零成本私有部署。

在线体验：[shotmail.pages.dev](https://shotmail.pages.dev/)，社区：[Telegram 群](https://t.me/dawn_shotmail)。

主要能力：

- 多域名收信与随机地址，用户中心一键生成并绑定账号
- AI 自动提取验证码与认证链接，收件箱一键复制
- 可选地址过期（`ENABLE_ADDRESS_EXPIRY`），过期自动清理
- Telegram Bot 推送、群组人机验证与广告清理
- 发信（UI/API/SMTP，DKIM）、附件与 S3 存储、Webhook
- 新粗野主义品牌界面：首页三步引导、常见问题、移动端固定操作条

部署方式见 [快速开始](/zh/guide/quick-start)。

## 什么是临时邮箱

临时邮箱，也被称为一次性邮箱或临时邮件地址，是一种用于临时接收邮件的虚拟邮箱。与常规邮箱不同，临时邮箱旨在提供一种匿名且临时的邮件接收解决方案。

临时邮箱往往由网站或在线服务提供商提供，用户可以在需要注册或接收验证邮件时使用临时邮箱地址，而无需暴露自己的真实邮箱地址。这样做的好处是可以保护个人隐私
