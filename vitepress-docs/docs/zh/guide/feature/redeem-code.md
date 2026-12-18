# 兑换码

设置 `ENABLE_REDEEM_CODE = true` 后，系统提供独立的 `/redeem` 页面，用于校验兑换码和发放权益，不处理支付、订单或库存。管理端生成的兑换码可以导出到外部平台销售。未启用时页面入口、管理菜单和相关 API 均不可用。

可选配置 `REDEEM_CODE_URL` 作为外部获取兑换码的链接；未配置时兑换页面不会展示该入口。

## 数据库

升级后先在 Admin 数据库页面执行数据库迁移，实际表结构以项目中的迁移文件和 `db/schema.sql` 为准。

管理端创建时由 Worker 使用 `crypto.randomUUID()` 生成无固定前缀的 UUID v4 兑换码。`code` 保存大小写敏感的明文兑换码，便于管理端导出；`redeem_type` 用于选择业务处理器；`value` 是由该处理器解析的普通字符串。`redeemed`、`result` 和兑换时间由本系统维护，其中 `result` 使用由 `JWT_SECRET` 派生的 AES-256-GCM 密钥保存加密后的 JSON 兑换结果。每个兑换码必须设置未来的 `expires_at`，到期后不能兑换或查询兑换结果。修改 `JWT_SECRET` 会同时使已有地址凭证和兑换结果失效。

外部平台只负责销售和发放管理端导出的兑换码，本项目不处理支付、订单和库存流程。

## 账号专属解限码（v1.3.0）

默认关闭。登录 ShotMail 后，从用户中心进入「领取邮箱解限码」。用户自行在 GitHub 给 `CZUtwit/shotmail` 点 Star，再回到兑换页选择「验证 Star 并发码」。Worker 只读取授权用户的 GitHub ID 和该仓库的 Star 状态。验证通过后，仅向本次登录的邮箱发码。收到邮件后，将 `SM-` 开头的完整兑换码粘贴至页面，选择「确认永久解限」。

::: warning GitHub 使用政策
将永久权益与 Star 绑定可能涉及 [GitHub 可接受使用政策第 4 条](https://docs.github.com/en/site-policy/acceptable-use-policies/github-acceptable-use-policies#4-spam-and-inauthentic-activity-on-github) 中对非真实互动的限制。启用前请检查适用政策。站点不会自动点星，也不会申请写入仓库的权限。
:::

### 配置与升级

1. 更新 Worker 和前端，在 Admin 的数据库页面执行迁移至 `v0.0.12`，确认已创建 `star_rewards`。独立建表脚本为 `db/2026-12-18-star-rewards.sql`。全新部署可直接初始化。
2. 开启用户系统，配置下方的 OAuth 参数后，在管理端用户设置中填写「兑换码与验证邮件发件地址」（`verifyMailSender`）。注册邮件验证可独立开关。按[发信配置](../config-send-mail.md)配置可投递至用户邮箱的通道，确认发件地址所属域名、可用额度及发信限制。
3. 在 GitHub 开发者设置中为此用途单独创建 OAuth App。将 Authorization callback URL 设为前端的 `https://mail.example.com/redeem`，替换为实际站点域名。不要添加语言前缀、查询参数或结尾斜杠。本地开发可使用 `http://localhost:端口/redeem` 或 `127.0.0.1`。
4. 通过 Worker 的 Secret 设置 `STAR_GITHUB_CLIENT_SECRET`，例如在 `worker/` 下运行 `pnpm exec wrangler secret put STAR_GITHUB_CLIENT_SECRET`。密钥不要写入仓库或任何 `VITE_*` 变量。将以下参数放入 Worker 变量，替换示例值后重新部署。

```toml
ENABLE_REDEEM_CODE = true
ENABLE_STAR_REWARD = true
STAR_GITHUB_CLIENT_ID = "your-oauth-app-client-id"
STAR_GITHUB_REDIRECT_URI = "https://mail.example.com/redeem"
```

### 发码与兑换规则

- OAuth 使用 PKCE 和绑定登录账号的单次 `state`，10 分钟有效。发码前必须由 GitHub 返回已点星状态。授权取消、验证失败或 GitHub 暂不可用时不发码。
- 每个 GitHub ID 同时只关联一个 ShotMail 账号，未兑换的关联随兑换码过期后可重新分配。每次重新发码需再次验证，至少间隔 60 秒。兑换码 15 分钟有效，只能兑换一次。重新发码会使旧码失效。发送失败时新码不可用。
- Worker 在 D1 记录 GitHub 数字 ID、有效期和兑换时间，仅保存授权状态和兑换码的哈希值。GitHub 访问令牌只在验证请求期间使用。邮件正文不写入站内发件箱，管理端导出不包含这类兑换码。
- 兑换成功永久解除当前账号的默认和角色邮箱数量上限，涵盖普通创建时的账号检查、随机创建、绑定和接收转移。角色、前缀、IP 限速、Turnstile、暂停域名、邮箱有效期及收发信限制均保持原规则。此后无需再次验证 Star。关闭功能会停止发码和兑换，已生效的权益保留。删除账号会一并删除关联记录。

## 管理端兑换码支持的权益

### 角色权益

```text
redeem_type = role
value = vip
```

`role` 必须存在于 `USER_ROLES`，且不能是 `ADMIN_USER_ROLE`。兑换后用户获得该角色配置的前缀、域名、地址数量和发信权限。永久无前缀应通过 `prefix: ""` 的角色实现。

用户已有非默认且与目标不同的角色时会拒绝覆盖，兑换码不会被消费；并发兑换不同角色也执行此检查。登录用户为本人兑换后，页面自动刷新角色配置和访问令牌。

### 发信额度

```text
redeem_type = send_balance
value = 100
```

给兑换页面中填写的目标邮箱增加 `address_sender.balance`。尚未初始化额度的邮箱会先按 `DEFAULT_SEND_BALANCE` 初始化，再累加兑换额度；已有记录不会重复获得默认额度。额度按邮箱地址管理；已被管理员禁用的发信地址不会因兑换自动启用。

### 专属邮箱

```text
redeem_type = address_prefix_once
value = vip
```

`value` 仅支持小写字母和数字，也可以为空字符串，并且必须为用户输入至少留出一个 `MAX_ADDRESS_LEN` 字符。兑换模块将它直接拼接到用户输入之前，再按不启用系统前缀的方式创建地址；地址名称仍执行站点配置的正则和黑名单校验。空字符串表示无前缀。首次兑换创建地址并将完整返回值加密写入 `result`。页面只展示地址及其访问凭证，不会自动切换或绑定邮箱。之后在有效期内重复兑换返回同一完整结果；若临时地址记录已被清理，兑换结果将不可再查询，系统不会重建该地址。

## 管理端

管理端的“兑换码”页面支持按类型筛选并显示对应业务列。“批量生成”和“导出”均使用当前筛选的类型；同一批次共用权益参数、启用状态和有效期，每次最多生成 500 个 UUID v4 兑换码，生成成功后会下载仅包含本批结果的 CSV。

列表可按单一类型导出包含真实兑换码的 CSV，导出弹窗必须指定条数，上限为 10,000 条。

## API

| 接口 | 用途 |
| --- | --- |
| `POST /redeem_api/query` | 查询兑换码类型、值及状态 |
| `POST /redeem_api/result` | 查询未过期兑换码的兑换结果 |
| `POST /redeem_api/redeem` | 兑换邮箱地址、更新用户角色或增加发信额度 |

上表的 `/redeem_api/*` 仅用于管理端生成的兑换码，凭码操作，无需邮箱地址、用户或 Admin 认证。如果站点设置了访问密码，站点密码仍优先应用。接口使用 IP 限流和访问控制。角色与额度业务写入和消费在同一个 D1 batch 中完成，只会成功消费一次。特殊地址码由首次成功请求固化完整结果，有效期内可重复取回。

### 解限码接口

以下接口均为 JSON 请求，必须携带登录账号的 `x-user-token`，同时受站点密码和 IP 限速约束。前端通过 `GET /open_api/settings` 的 `enableStarReward` 判断是否展示入口，通过 `GET /user_api/settings` 的 `unlimited_addresses` 读取永久解限状态。

| 接口 | 请求与结果 |
| --- | --- |
| `POST /user_api/star_reward/start` | 提交 `{}`，返回 GitHub 授权 `url`。浏览器保留 `state` 并在同一标签页跳转。 |
| `POST /user_api/star_reward/verify` | 提交回调中的 `code` 与 `state`。成功返回 `success`、`expiresIn` 和 `retryAfter`，时间单位为秒。响应不包含兑换码。 |
| `POST /user_api/star_reward/redeem` | 提交邮件中的 `code`，成功返回 `success` 和 `unlimited_addresses`。无法指定其他账号或收件地址。 |

## 扩展类型

新增权益时增加新的 `redeem_type` 处理器，并为该类型实现严格的 `value` 校验、预览和业务逻辑即可，无需修改 `redeem_codes` 表。
