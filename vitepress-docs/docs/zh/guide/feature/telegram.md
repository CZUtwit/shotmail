# 配置 Telegram Bot

官方群：[ShotMail 临时邮箱](https://t.me/dawn_shotmail)，群验证机器人 [@ShotMailVerifyBot](https://t.me/ShotMailVerifyBot)

::: warning 注意
worker 默认的 `worker.dev` 域名的证书是不被 telegram 支持的，配置 Telegram Bot 请使用自定义域名
:::

> [!NOTE]
> 如果要使用 Telegram Bot, 请先绑定 `KV`
>
> 如果不需要 Telegram Bot, 可跳过此步骤
>
> 如果你想 Telegram 的解析邮件能力更强，参考 [配置 worker 使用 wasm 解析邮件](/zh/guide/feature/mail_parser_wasm_worker)

## Telegram Bot 配置

请先创建一个 Telegram Bot，然后获取 `token`，然后执行下面的命令，将 `token` 添加到 secrets 中

> [!NOTE]
> 如果你觉得麻烦，也可以直接明文放在 `wrangler.toml` 中 `[vars]` 下面，但是不推荐这样做

如果你是通过 UI 部署的，可以在 Cloudflare 的 UI 界面中添加到 `Variables and Secrets` 下面

```bash
# 切换到 worker 目录
cd worker
pnpm wrangler secret put TELEGRAM_BOT_TOKEN
```

## Bot

- 可设置白名单用户
- 点击`初始化`即可完成配置。
- 点击`查看状态`，可以查看当前配置的状态。

![telegram](/feature/telegram.png)

## 语言切换功能

> [!NOTE]
> 此功能从 v1.2.0 版本开始支持

Telegram Bot 支持中英文切换，用户可以通过 `/lang` 命令设置语言偏好。

### 启用语言切换

需要在 worker 变量中配置 `TG_ALLOW_USER_LANG = true` 才能启用此功能。

### 使用方法

- `/lang zh` - 切换为中文
- `/lang en` - 切换为英文
- `/lang` - 查看当前语言设置

语言偏好会保存到 KV 中，每个用户可以独立设置。

## 每用户邮件推送

Telegram Bot 支持 **每用户独立推送**，用户绑定地址后，该地址收到的邮件会自动推送给对应用户。

### 用户操作流程

1. 在 Telegram 中找到你部署的 Bot
2. 使用 `/new [name@domain]` 创建新邮箱地址，或使用 `/bind <credential>` 绑定已有地址
3. 绑定后，该地址收到邮件时会 **自动推送通知给你**
4. 使用 `/address` 查看已绑定的地址列表
5. 使用 `/unbind <address>` 解绑地址

> [!TIP]
> 每个用户最多可绑定 `TG_MAX_ADDRESS`（默认 5）个地址

### 全局推送

管理员可以在后台 `设置` -> `Telegram` 页面开启 **全局邮件推送**，将所有邮件推送给指定的 Telegram 用户 ID 列表。

- `enableGlobalMailPush`: 是否开启全局推送
- `globalMailPushList`: 接收全局推送的 Telegram 用户 ID 列表

> [!NOTE]
> 全局推送和每用户推送可以同时生效。如果某地址已绑定用户，同时该用户也在全局推送列表中，则会收到两条通知。

### 附件推送

> [!NOTE]
> 此功能从 v1.5.0 版本开始支持

配置 `ENABLE_TG_PUSH_ATTACHMENT = true` 后，邮件附件会随推送一起发送到 Telegram。

- 单个附件大小限制 50MB（Telegram Bot API 限制），超过的附件会被跳过
- 多附件通过 `sendMediaGroup` 批量发送，每批最多 6 个
- 第一个附件会附带邮件发件人和主题信息作为 caption

## 群组人机验证

开启后，用户申请加入机器人为管理员的群组时，机器人会先在私聊中发送一道算术题，答对自动批准入群，答错次数用完或超时则拒绝申请，可有效拦截广告机器人。

### 配置步骤

1. 按上文创建机器人并配置 `TELEGRAM_BOT_TOKEN`，为 Worker 绑定自定义域名（webhook 不支持 `workers.dev` 域名）。
2. 在后台 `设置` -> `Telegram` 页面填写 `Webhook 域名`（即绑定的自定义域名），保存后点击`初始化`。
3. 把机器人加入群组并设为管理员，至少勾选`邀请用户`权限（建议同时勾选`限制成员`、`删除消息`）。
4. 在群组设置中开启`新成员需管理员批准`（入群申请模式）。
5. 回到后台 Telegram 页面开启`启用群组人机验证`，按需调整`验证超时时间`、`验证最多答错次数`与`验证通过后的欢迎语`，保存后生效。

### 说明

- 验证题目为随机算术题（加、减、乘），以按钮形式作答；题目语言跟随申请者的 Telegram 语言（中文/英文）。
- 超时未作答的申请会在下一次入群申请或定时任务（每 30 分钟）时自动拒绝。
- 管理员手动添加的成员不走入群申请流程，不受验证影响。
- webhook 请求使用 `secret_token` 校验来源（由机器人 token 派生，无需额外配置）。

## 群组广告清理

开启后，机器人为管理员的群组中，普通成员发送的广告消息会被自动删除，可与群组人机验证配合使用：验证拦住广告机器人入群，广告清理处理漏网的广告消息。

### 配置步骤

1. 把机器人设为群组管理员并勾选`删除消息`权限。
2. 在 BotFather 中关闭机器人的 Group Privacy（`/setprivacy` 选择机器人后点 `Turn off`），机器人才能看到群内的每条消息。
3. 在后台 Telegram 页面开启`启用群组广告清理`（默认开启），按需调整`删除外部 Telegram 链接`、`新成员链接限制时长`与`广告关键词`，保存后生效。

### 删除规则

普通成员的消息命中任一规则即删除（管理员与群主的消息不受影响）：

- 含外部 Telegram 群/频道链接（本群与机器人自身的链接除外），可关闭此规则；
- 命中广告关键词（默认含兼职、刷单、引流等常见广告词，可自行增删；匹配时会忽略空格与零宽字符）；
- 转发自频道且带链接；
- 新成员在限制时长（默认 24 小时，0 为关闭）内发送链接；入群时间以机器人记录的成员加入时间为准。

编辑过的消息同样会按上述规则检查。

## 通告机器人

通告机器人是独立于主机器人的第二个机器人，用于发布项目通告：用户发送 `/start` 订阅后，通告会第一时间发到其私聊；管理员在后台一键发送时，通告会群发给所有订阅者，并同步发到群组置顶。

### 配置步骤

1. 在 BotFather 中用 `/newbot` 再创建一个机器人（例如 `ShotMailNewsBot`），开启允许加入群组（`/setjoingroups` 设为 Enable），隐私模式保持开启即可。
2. 把新机器人的 token 配置为 Worker 密钥 `TELEGRAM_NEWS_BOT_TOKEN`。
3. 在后台 `设置` -> `Telegram` 页面点击`初始化通告机器人`，webhook 会注册到 `https://<Webhook 域名>/telegram/news/webhook`，通告机器人用户名会自动填入。
4. 将机器人设为目标群管理员，需要置顶时授予置顶权限。机器人首次成为管理员时会在群内提示 Chat ID。核对这个负数 ID，填入后台的「通告群组 Chat ID」并保存。机器人进出群组不再更改此设置。升级后请先核对原有 ID。
5. 选择订阅者、群组或两者，再发送通告。如只发私聊，取消勾选「发到群里」。后台分别显示订阅者成功、失败和移除人数，以及发群与置顶结果。若仅置顶失败，请手动置顶，避免重复群发。

调用 `POST /admin/telegram/news/announce` 时，`toGroup` 和 `toSubscribers` 默认为 `true`，不能同时关闭。向群组发布时，可传字符串 `expectedGroupChatId` 核对已保存的目标。未配置群或 ID 不一致时，接口在任何发送前返回 `409`。

### 入群需先关注通告机器人

开启`入群需先关注通告机器人`（需同时开启群组人机验证）后，申请入群的用户须先关注通告机器人（发送 `/start` 订阅），再答算术题，形成双重验证：

- 未关注者会收到引导消息，点击按钮关注后回到验证对话点`我已关注`继续答题；关注成功时验证也会自动继续。
- 已关注者直接进入答题环节；超时未完成仍按验证超时规则拒绝申请。
- 用户退订（`/stop`）后再次申请入群时需重新关注；已在群成员不受影响。

## Mini App

可以通过命令行部署，或者 UI 界面部署

### UI 部署

其他步骤参考 [UI 部署](/zh/guide/cli/pages) 中的 `前后端分离部署`

> [!NOTE]
> 从这里下载 zip, [telegram-frontend.zip](https://github.com/CZUtwit/shotmail/releases/latest/download/telegram-frontend.zip)
>
> 修改压缩包里面的 index-xxx.js 文件 ，xx 是随机的字符串
>
> 搜索 `https://temp-email-api.xxx.xxx` ，替换成你worker 的域名，然后部署新的zip文件

### 命令行部署

```bash
cd frontend
pnpm install
cp .env.example .env.prod
# 修改 .env.prod 文件，设置 VITE_IS_TELEGRAM=true
# --project-name 可以单独为 mini app 创建一个 pages, 你也可以公用一个 pages，但是可能遇到 js 加载不了的问题
pnpm run deploy:telegram --project-name=<你的项目名称>
```

> [!WARNING]
> Windows 用户请注意：`npm scripts` 中的 `VITE_IS_TELEGRAM=true` 内联环境变量写法在 Windows 上不生效。
> 请在 `.env.prod` 文件中手动设置 `VITE_IS_TELEGRAM=true`，然后使用普通的 build 命令代替：
> ```bash
> pnpm run build
> ```

- 部署完成后，请在 admin 后台的 `设置` -> `电报小程序` 页面 `电报小程序 URL` 中填写网页 URL。
- 请在 `@BotFather` 处执行 `/setmenubutton`，然后输入你的网页地址，设置左下角的 `Open App` 按钮。
- 请在 `@BotFather` 处执行 `/newapp` 新建 app 来注册 mini app。
