---
# https://vitepress.dev/reference/default-theme-home-page
layout: home

hero:
  name: "ShotMail 闪邮箱"
  tagline: "用独立地址接收验证邮件，一键复制验证码。支持多域名，可在 Cloudflare 上自托管。"
  actions:
    - theme: brand
      text: 立即试用
      link: https://shotmail.pages.dev/
    - theme: alt
      text: 命令行部署
      link: /zh/guide/quick-start
    - theme: alt
      text: 通过用户界面部署
      link: /zh/guide/quick-start
    - theme: alt
      text: 通过 Github Actions 部署
      link: /zh/guide/quick-start

features:
  - title: 用自己的域名收信
    details: 在 Cloudflare 上部署邮箱，为不同网站和测试环境生成独立地址。
  - title: 在收件箱复制验证码
    details: 使用 Worker 本地规则提取验证码，也可选用 Workers AI 识别认证链接。
  - title: 为邮箱设置期限
    details: 启用过期功能后，设有期限的邮箱到期立即拒收。定时任务分批清理关联数据。
  - title: 用 Telegram 接收通知
    details: 绑定邮箱接收新邮件提醒。管理员可向订阅者或指定群组发送通告并查看投递结果。
  - title: 管理邮件和附件
    details: 按关键词筛选邮件，查看和下载附件，或配置 S3 存储。
  - title: 接入应用和邮件客户端
    details: 通过 API 或 Webhook 接入应用，也可部署 SMTP/IMAP 代理连接邮件客户端。
---
