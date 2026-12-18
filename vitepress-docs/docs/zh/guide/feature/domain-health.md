# 域名健康与防滥用

v1.1.0 在 **管理后台 → 域名健康** 集中显示域名状态与收信限额。首次升级无需迁移数据库。主动检查、自动暂停、告警和限额默认关闭。

## 检查域名

1. 在 `DOMAINS` 中配置收信域名。点击 **检查 MX**，Worker 通过 Cloudflare DNS over HTTPS 查询已配置的域名。每次最多检查 20 个，优先检查最久未查的域名。每组并行 4 个，每个查询最多等待 4 秒。
2. 查看 MX 主机名、上次检查时间和最近 24 小时的留存邮件。统计只包含收件地址域名完全匹配、仍保存在 `raw_mails` 的邮件。删除、转发后删除及子域名来信会影响结果。MX 正常仅说明有接收邮件的 DNS 记录，请另发测试邮件确认路由和投递。
3. 勾选 **手动暂停创建** 并保存，即可停止在该域名和下级子域名创建地址。此规则适用于用户、管理员、兑换码和 Telegram 创建入口。暂停本身不影响已有邮箱登录或收信。
4. 如需自动检查，先为 Worker 配置 Cron Trigger，再勾选 **随 Worker 定时任务检查 MX** 并保存。手动检查和定时检查都会更新状态。启用自动暂停后，连续两次查到域名不存在、没有 MX 或 Null MX 时暂停创建。超时、解析错误和截断的应答会中断连续失败计数，已自动暂停的域名保持暂停，直至查到有效 MX。手动暂停需要手动取消。

例如，以下 Wrangler 配置每 15 分钟触发一次。请先核对已有计划。每次触发还会运行已启用的过期地址和邮件清理任务。

```toml
[triggers]
crons = ["*/15 * * * *"]
```

如需 Telegram 告警，在 Worker 中配置 `TELEGRAM_BOT_TOKEN`，并填写有权接收通知的数字聊天 ID。群 ID 可为负数。仅在确认异常和恢复时发送，接收方与通告群分开配置。留空关闭。发送失败不回滚检查结果，也不会自动重发。

## 设置限额

数值范围为 0 到 1,000,000 的整数，0 表示关闭。建议先观察正常流量再启用，特别注意共享出口 IP 和批量接收验证码的场景。

| 设置 | 计数方式 |
| --- | --- |
| 每 IP 每分钟或每日创建请求 | `/api/new_address` 和 `/user_api/random_address` 共享，使用 Cloudflare 提供的 `CF-Connecting-IP`。通过已有验证后按请求计数，后续创建失败也计入。分钟超限的请求不再消耗当日额度。 |
| 每邮箱每分钟来信 | 对通过收件校验的投递尝试计数，包含站内转发的目标邮箱。 |
| 每邮箱容量（MiB） | 统计收件箱中存储的邮件正文源数据字节数，兼容纯文本和 gzip。删除邮件后释放容量，不含索引和外部附件。 |

分钟按整分钟重置，每日按 UTC 零点重置。启用 IP 限额后，缺少可信 IP 的创建请求返回 `403`，超限返回 `429` 和 `Retry-After`（秒）。后台显示当前时段超限的 IP 或邮箱数量。可输入指定 IP 重置两个创建计数。现有 Turnstile、黑白名单和角色上限仍独立生效。

::: warning
收信超限时 Worker 永久拒收该次投递，不再转发或通知，不会自动重试。大邮箱的容量检查需要统计已有邮件字节数，会增加 D1 读取成本。
:::

配置、检查快照和限额计数复用 D1 的 `settings` 表。计数键使用服务端密钥与 IP 或地址的摘要，密钥轮换会重置这些计数。定时任务清理过期计数，使用计数限额时请配置 Cron Trigger。没有触发器时计数仍按时段失效，但旧记录会保留。

## 管理 API

以下接口沿用 [管理后台](./admin.md) 的鉴权规则。

| 方法和路径 | 用途 |
| --- | --- |
| `GET /admin/domain_health` | 返回 `settings`、`domains`、`telegramConfigured` 和当前时段的 `overLimit`。检查时间是毫秒时间戳，最近收信时间为 UTC。 |
| `POST /admin/domain_health/settings` | 提交完整配置，建议先读取再修改。仅允许暂停 `DOMAINS` 已配置的域名。 |
| `POST /admin/domain_health/check` | 无需请求体，立即检查一批域名，返回 `checked` 和 `alertFailed`。 |
| `POST /admin/domain_health/reset_ip` | 请求体示例为 `{"ip":"192.0.2.1"}`，仅清除该 IP 当前的创建计数。 |

默认配置如下。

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

公开的 `GET /open_api/settings` 保留完整 `domains` 和 `domainLabels`，新增 `pausedDomains`。客户端应从新建邮箱选项排除暂停的域名及其子域名。服务端在创建时再次校验。
