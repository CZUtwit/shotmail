export const MESSAGE_REGISTRY = {
  "components.FilterEditor": {
    "hint": { "zh": "未设置条件时全部通过", "en": "No conditions: match everything" },
    "visual": { "zh": "可视化", "en": "Visual" },
    "invalid": { "zh": "规则无效，请检查结构、操作符、选项和正则；最多 8 层、100 个节点", "en": "Invalid rule: check structure, operators, options and regex. Maximum 8 levels and 100 nodes." },
    "and": { "zh": "与：全部满足", "en": "AND: all match" },
    "or": { "zh": "或：任一满足", "en": "OR: any match" },
    "not": { "zh": "非：取反", "en": "NOT: negate" },
    "logic": { "zh": "规则类型", "en": "Rule type" },
    "condition": { "zh": "匹配条件", "en": "Condition" },
    "remove": { "zh": "移除", "en": "Remove" },
    "field": { "zh": "字段", "en": "Field" },
    "operator": { "zh": "操作符", "en": "Operator" },
    "value": { "zh": "匹配值", "en": "Value" },
  },
  "components.WebhookComponent": {
    "filter": { "zh": "过滤条件", "en": "Filter" },
    "filterHelp": { "zh": "可输入 header.List-ID 等字段。文本默认忽略大小写；正则使用 JavaScript 语法，flags 可选 i、m、s。", "en": "Custom headers: e.g. header.List-ID. Text ignores case by default; regex uses JavaScript syntax with optional i, m, s flags." },
    "filter_from": { "zh": "发件人", "en": "Sender" },
    "filter_to": { "zh": "实际收件邮箱", "en": "Delivery address" },
    "filter_subject": { "zh": "主题", "en": "Subject" },
    "filter_text": { "zh": "纯文本正文", "en": "Plain text" },
    "filter_html": { "zh": "HTML 正文", "en": "HTML body" },
    "filter_equals": { "zh": "等于", "en": "Equals" },
    "filter_contains": { "zh": "包含", "en": "Contains" },
    "filter_startsWith": { "zh": "开头匹配", "en": "Starts with" },
    "filter_endsWith": { "zh": "结尾匹配", "en": "Ends with" },
    "filter_regex": { "zh": "正则匹配", "en": "Regular expression" },
    "filter_caseSensitive": { "zh": "区分大小写", "en": "Case sensitive" },
    "filter_flags": { "zh": "正则标志", "en": "Regex flags" },
    "filterSkipped": { "zh": "条件不匹配，未发送 Webhook", "en": "Conditions did not match; webhook not sent" },
    "filterMatched": { "zh": "条件匹配（仅检查，未发送）", "en": "Conditions match (check only; not sent)" },
    "checkFilter": { "zh": "仅检查规则", "en": "Check only" },
    "filterCheckTip": { "zh": "仅检查是否匹配，不发送 Webhook。“测试”按原配置真实发送，不检查过滤条件。", "en": "Checks matching only; no webhook is sent. Test sends using the existing settings without applying filters." },
    "randomMail": { "en": "Random email", "zh": "随机邮件" },
    "specifiedMail": { "en": "Specify ID", "zh": "指定 ID" },
    "mailId": { "en": "Email ID", "zh": "邮件 ID" },
    "invalidMailId": { "en": "Enter a valid positive integer email ID", "zh": "请输入有效的正整数邮件 ID" },
    "cancel": { "en": "Cancel", "zh": "取消" },
    "enable": {
      "en": "Enable",
      "zh": "启用"
    },
    "fillInDemoTip": {
      "en": "Please modify the URL and other settings to your own",
      "zh": "请修改URL和其他设置为您自己的配置"
    },
    "notEnabled": {
      "en": "Webhook is not enabled for you",
      "zh": "Webhook 未开启，请联系管理员开启"
    },
    "presets": {
      "en": "Presets",
      "zh": "示例模板"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "successTip": {
      "en": "Success",
      "zh": "成功"
    },
    "test": {
      "en": "Test",
      "zh": "测试"
    },
    "urlMissing": {
      "en": "URL is required",
      "zh": "URL 不能为空"
    }
  },
  "components.MailBox": {
    "stopSearch": {"zh": "停止搜索", "en": "Stop search"},
    "searching": {"zh": "正在搜索，已匹配 {count} 封", "en": "Searching · {count} matches"},
    "noResults": {"zh": "没有符合条件的邮件", "en": "No matching messages"},
    "markSelectedRead": {"zh": "标为已读", "en": "Mark as read"},
    "unreadOnly": {"zh": "仅未读", "en": "Unread"},
    "searchAll": {"zh": "搜索全部邮件", "en": "Search all mail"},
    "deleted": {
      "en": "Messages deleted",
      "zh": "邮件已删除"
    },
    "clearFilters": {
      "en": "Clear filter",
      "zh": "清除筛选"
    },
    "matches": {
      "en": "Matches {count}",
      "zh": "匹配 {count} 封"
    },
    "noMatches": {
      "en": "No matches on this page",
      "zh": "本页没有匹配的邮件"
    },
    "total": {
      "en": "Total {count}",
      "zh": "共 {count} 封邮件"
    },
    "selected": {
      "en": "{count} selected",
      "zh": "已选 {count} 封"
    },
    "emptyInboxTitle": {
      "en": "No mail yet",
      "zh": "还没有邮件"
    },
    "emptyInboxTip": {
      "en": "Paste the address above into the sign-up form and verification emails will appear here in real time. No need to keep refreshing; new mail shows up automatically.",
      "zh": "把上面的地址填到注册页面，验证码邮件会实时出现在这里。不用反复刷新，邮件到了会自动提醒你。"
    },
    "copyAddress": {
      "en": "Copy email address",
      "zh": "复制邮箱地址"
    },
    "copySuccess": {
      "en": "Copied",
      "zh": "复制成功"
    },
    "copyFailed": {
      "en": "Copy failed",
      "zh": "复制失败"
    },
    "refreshInbox": {
      "en": "Refresh inbox",
      "zh": "刷新收件箱"
    },
    "selectMailTip": {
      "en": "Select a message on the left to read it here. Verification codes are extracted automatically and can be copied with one click.",
      "zh": "点左侧任意一封邮件，这里会显示全文。验证码会自动提取出来，点一下就能复制。"
    },
    "attachments": {
      "en": "Show Attachments",
      "zh": "查看附件"
    },
    "autoRefresh": {
      "en": "Auto Refresh",
      "zh": "自动刷新"
    },
    "backToList": {
      "en": "Back to List",
      "zh": "返回列表"
    },
    "cancelMultiAction": {
      "en": "Cancel Multi Action",
      "zh": "取消多选"
    },
    "delete": {
      "en": "Delete",
      "zh": "删除"
    },
    "deleteMailTip": {
      "en": "Are you sure you want to delete mail?",
      "zh": "确定要删除邮件吗?"
    },
    "downloadMail": {
      "en": "Download Mail",
      "zh": "下载邮件"
    },
    "emptyInbox": {
      "en": "Your inbox is empty",
      "zh": "收件箱为空"
    },
    "forwardMail": {
      "en": "Forward",
      "zh": "转发"
    },
    "keywordQueryTip": {
      "en": "Filter current page",
      "zh": "筛选本页的发件人、主题或正文"
    },
    "multiAction": {
      "en": "Multi Action",
      "zh": "多选"
    },
    "nextMail": {
      "en": "Next",
      "zh": "下一封"
    },
    "pleaseSelectMail": {
      "en": "Please select mail",
      "zh": "请选择邮件"
    },
    "prevMail": {
      "en": "Previous",
      "zh": "上一封"
    },
    "query": {
      "en": "Query",
      "zh": "查询"
    },
    "refresh": {
      "en": "Refresh",
      "zh": "刷新"
    },
    "refreshAfter": {
      "en": "Refresh After {msg} Seconds",
      "zh": "{msg}秒后刷新"
    },
    "reply": {
      "en": "Reply",
      "zh": "回复"
    },
    "saveToS3": {
      "en": "Save to S3",
      "zh": "保存到S3"
    },
    "selectAll": {
      "en": "Select page",
      "zh": "全选本页"
    },
    "showHtmlMail": {
      "en": "Show Html Mail",
      "zh": "显示HTML邮件"
    },
    "showTextMail": {
      "en": "Show Text Mail",
      "zh": "显示纯文本邮件"
    },
    "success": {
      "en": "Success",
      "zh": "成功"
    },
    "unselectAll": {
      "en": "Unselect All",
      "zh": "取消全选"
    }
  },
  "components.AiExtractInfo": {
    "authCode": {
      "en": "Verification Code",
      "zh": "验证码"
    },
    "authLink": {
      "en": "Authentication Link",
      "zh": "认证链接"
    },
    "copyFailed": {
      "en": "Copy failed",
      "zh": "复制失败"
    },
    "copySuccess": {
      "en": "Copied successfully",
      "zh": "复制成功"
    },
    "open": {
      "en": "Open",
      "zh": "打开"
    },
    "otherLink": {
      "en": "Other Link",
      "zh": "其他链接"
    },
    "serviceLink": {
      "en": "Service Link",
      "zh": "服务链接"
    },
    "subscriptionLink": {
      "en": "Subscription Link",
      "zh": "订阅链接"
    }
  },
  "components.MailContentRenderer": {
    "copyCode": {
      "en": "Copy code",
      "zh": "复制验证码"
    },
    "copySuccess": {
      "en": "Copied",
      "zh": "复制成功"
    },
    "copyFailed": {
      "en": "Copy failed",
      "zh": "复制失败"
    },
    "prevMail": {
      "en": "Previous",
      "zh": "上一封"
    },
    "nextMail": {
      "en": "Next",
      "zh": "下一封"
    },
    "backToList": {
      "en": "Back to list",
      "zh": "返回列表"
    },
    "from": {
      "en": "From",
      "zh": "发件人"
    },
    "to": {
      "en": "To",
      "zh": "收件人"
    },
    "mailDetails": {
      "en": "Mail details",
      "zh": "邮件详情"
    },
    "moreActions": {
      "en": "More actions",
      "zh": "更多操作"
    },
    "more": { "en": "More", "zh": "更多" },
    "attachments": {
      "en": "Attachments",
      "zh": "附件"
    },
    "delete": {
      "en": "Delete",
      "zh": "删除"
    },
    "deleteMailTip": {
      "en": "Are you sure you want to delete mail?",
      "zh": "确定要删除邮件吗?"
    },
    "downloadMail": {
      "en": "Download Mail",
      "zh": "下载邮件"
    },
    "forward": {
      "en": "Forward",
      "zh": "转发"
    },
    "fullscreen": {
      "en": "Fullscreen",
      "zh": "全屏"
    },
    "markAsRead": {
      "en": "Mark as Read",
      "zh": "标为已读"
    },
    "markAsUnread": {
      "en": "Mark as Unread",
      "zh": "标为未读"
    },
    "loadRemoteImages": {
      "en": "Load Images",
      "zh": "加载图片"
    },
    "remoteImagesBlocked": {
      "en": "{count} remote resources blocked to protect your privacy",
      "zh": "已阻止 {count} 项外部资源以保护隐私"
    },
    "reply": {
      "en": "Reply",
      "zh": "回复"
    },
    "saveToS3": {
      "en": "Save to S3",
      "zh": "保存到S3"
    },
    "showHtmlMail": {
      "en": "Show HTML Mail",
      "zh": "显示HTML邮件"
    },
    "showTextMail": {
      "en": "Show Text Mail",
      "zh": "显示纯文本邮件"
    },
    "size": {
      "en": "Size",
      "zh": "大小"
    }
  },
  "components.Turnstile": {
    "refresh": {
      "en": "Refresh",
      "zh": "刷新"
    }
  },
  "components.SendBox": {
    "cancelMultiAction": {
      "en": "Cancel Multi Action",
      "zh": "取消多选"
    },
    "delete": {
      "en": "Delete",
      "zh": "删除"
    },
    "deleteMailTip": {
      "en": "Are you sure you want to delete mail?",
      "zh": "确定要删除邮件吗?"
    },
    "emptySent": {
      "en": "No sent emails",
      "zh": "发件箱为空"
    },
    "multiAction": {
      "en": "Multi Action",
      "zh": "多选"
    },
    "pleaseSelectMail": {
      "en": "Please select a mail to view.",
      "zh": "请选择一封邮件查看。"
    },
    "refresh": {
      "en": "Refresh",
      "zh": "刷新"
    },
    "selectAll": {
      "en": "Select All of This Page",
      "zh": "全选本页"
    },
    "showCode": {
      "en": "Change View Original Code",
      "zh": "切换查看元数据"
    },
    "success": {
      "en": "Success",
      "zh": "成功"
    },
    "unselectAll": {
      "en": "Unselect All",
      "zh": "取消全选"
    }
  },
  "components.AddressSelect": {
    "selectMailbox": {
      "en": "Select Mailbox",
      "zh": "选择邮箱"
    },
    "copied": {
      "en": "Copied",
      "zh": "已复制"
    },
    "copy": {
      "en": "Copy",
      "zh": "复制"
    },
    "localAddresses": {
      "en": "Local Email Addresses",
      "zh": "本地邮箱地址"
    },
    "linkedMailboxes": {
      "en": "Linked Mailboxes",
      "zh": "已绑定邮箱"
    }
  },
  "components.AddressCredentialModal": {
    "passwordOnlyTip": {
      "en": "Sign in with the mailbox password to view a session token.",
      "zh": "请使用邮箱密码登录后查看当前会话 Token。"
    },
    "sessionToken": {
      "en": "Session Token",
      "zh": "会话 Token"
    },
    "expiresAt": {
      "en": "Expires at",
      "zh": "到期时间"
    },
    "sessionTokenTip": {
      "en": "This token expires at the time shown above. Sign in again after expiry. Auto-login links and QR codes use the same token and expire with it.",
      "zh": "此 Token 在上述时间到期，过期后请重新登录。自动登录链接和二维码使用同一个 Token，并在同一时间失效。"
    },
    "addressCredential": {
      "en": "Address Credential",
      "zh": "地址凭证"
    },
    "addressCredentialLabel": {
      "en": "Mailbox access credential",
      "zh": "邮箱访问凭证"
    },
    "addressPassword": {
      "en": "Mailbox Password",
      "zh": "邮箱密码"
    },
    "agentAccess": {
      "en": "AI Agent",
      "zh": "AI Agent"
    },
    "agentAccessTip": {
      "en": "Use this mailbox from an AI agent with the Address JWT and parsed-mail APIs.",
      "zh": "AI Agent 可使用 Address JWT 和 parsed-mail API 读取这个邮箱。"
    },
    "agentConfig": {
      "en": "Agent config",
      "zh": "Agent 配置"
    },
    "agentSkill": {
      "en": "Agent skill",
      "zh": "Agent skill"
    },
    "apiBase": {
      "en": "API Base",
      "zh": "API 地址"
    },
    "autoLoginLink": {
      "en": "Auto-login link",
      "zh": "自动登录链接"
    },
    "autoLoginQrCode": {
      "en": "Scan to open on mobile",
      "zh": "手机扫码打开"
    },
    "autoLoginQrCodeTip": {
      "en": "Anyone with this QR code can access this mailbox. Do not share it.",
      "zh": "任何获取此二维码的人都可以访问该邮箱，请勿分享。"
    },
    "copyFailed": {
      "en": "Copy failed",
      "zh": "复制失败"
    },
    "copySection": {
      "en": "Copy",
      "zh": "复制"
    },
    "copySuccess": {
      "en": "Copied",
      "zh": "已复制"
    },
    "currentAddress": {
      "en": "Email address",
      "zh": "邮箱地址"
    },
    "docs": {
      "en": "Docs",
      "zh": "文档"
    },
    "imapHost": {
      "en": "IMAP host",
      "zh": "IMAP 主机"
    },
    "imapPort": {
      "en": "IMAP port",
      "zh": "IMAP 端口"
    },
    "password": {
      "en": "Password",
      "zh": "密码"
    },
    "plainOrProxyTls": {
      "en": "Plain or proxy TLS",
      "zh": "明文或代理层 TLS"
    },
    "security": {
      "en": "Security",
      "zh": "安全"
    },
    "smtpHost": {
      "en": "SMTP host",
      "zh": "SMTP 主机"
    },
    "smtpImapAccess": {
      "en": "SMTP / IMAP",
      "zh": "SMTP / IMAP"
    },
    "smtpImapTip": {
      "en": "Use these values in mail clients after the administrator configures the SMTP/IMAP proxy. The password can be the Address JWT shown here, or the mailbox password when you have it.",
      "zh": "管理员配置 SMTP/IMAP 代理后，可在邮件客户端中使用这些信息。密码可使用这里展示的 Address JWT，也可使用你持有的邮箱密码。"
    },
    "smtpPort": {
      "en": "SMTP port",
      "zh": "SMTP 端口"
    },
    "starttls": {
      "en": "STARTTLS",
      "zh": "STARTTLS"
    },
    "tip": {
      "en": "Use these credentials only with clients and agents you trust.",
      "zh": "请只在可信的客户端和 Agent 中使用这些凭证。"
    },
    "title": {
      "en": "Address Credentials & Connection Methods",
      "zh": "地址凭证与连接方式"
    },
    "username": {
      "en": "Username",
      "zh": "用户名"
    }
  },
  "views.user.UserMailBox": {
    "addressQueryTip": {
      "en": "Leave blank to query all addresses",
      "zh": "留空查询所有地址"
    },
    "query": {
      "en": "Query",
      "zh": "查询"
    }
  },
  "views.Index": {
    "refreshPaused": {
      "en": "Refresh paused",
      "zh": "已暂停刷新"
    },
    "autoRefresh": {
      "en": "Auto Refresh",
      "zh": "自动刷新"
    },
    "refreshAfter": {
      "en": "Refresh in {msg}s",
      "zh": "{msg}秒后自动刷新"
    },
    "copyAddress": {
      "en": "Copy address",
      "zh": "复制地址"
    },
    "copySuccess": {
      "en": "Copied",
      "zh": "复制成功"
    },
    "copyFailed": {
      "en": "Copy failed",
      "zh": "复制失败"
    },
    "refreshInbox": {
      "en": "Refresh inbox",
      "zh": "刷新收件箱"
    },
    "about": {
      "en": "About",
      "zh": "关于"
    },
    "mailboxSettings": {
      "en": "Mailbox Settings",
      "zh": "邮箱设置"
    },
    "appearance": {
      "en": "Appearance",
      "zh": "外观"
    },
    "auto_reply": {
      "en": "Auto Reply",
      "zh": "自动回复"
    },
    "enterSimpleMode": {
      "en": "Simple Mode",
      "zh": "极简模式"
    },
    "inbox": {
      "en": "Inbox",
      "zh": "收件箱"
    },
    "query": {
      "en": "Query",
      "zh": "查询"
    },
    "s3Attachment": {
      "en": "S3 Attachment",
      "zh": "S3附件"
    },
    "saveToS3Success": {
      "en": "save to s3 success",
      "zh": "保存到s3成功"
    },
    "sendbox": {
      "en": "Sent",
      "zh": "发件箱"
    },
    "sendmail": {
      "en": "Send Mail",
      "zh": "发送邮件"
    },
    "webhookSettings": {
      "en": "Webhook Settings",
      "zh": "Webhook 设置"
    }
  },
  "views.Footer": {
    "backTop": {"zh": "回到顶部", "en": "Back to top"},
    "quickLinks": {
      "en": "Quick links",
      "zh": "快速链接"
    },
    "githubRepo": {
      "en": "GitHub repository",
      "zh": "GitHub 仓库"
    },
    "telegramGroup": {
      "en": "Telegram community",
      "zh": "Telegram 社群"
    },
    "docsSite": {
      "en": "Documentation",
      "zh": "使用文档"
    },
    "copyright": {
      "en": "Copyright",
      "zh": "版权所有"
    }
  },
  "views.user.UserSettings": {
    "actions": {
      "en": "Actions",
      "zh": "操作"
    },
    "createPasskey": {
      "en": "Create Passkey",
      "zh": "创建 Passkey"
    },
    "created_at": {
      "en": "Created At",
      "zh": "创建时间"
    },
    "deletePasskey": {
      "en": "Delete Passkey",
      "zh": "删除 Passkey"
    },
    "logout": {
      "en": "Logout",
      "zh": "退出登录"
    },
    "logoutConfirm": {
      "en": "Are you sure you want to logout?",
      "zh": "确定要退出登录吗？"
    },
    "passkeyCreated": {
      "en": "Passkey created successfully",
      "zh": "Passkey 创建成功"
    },
    "passkeyNamePlaceholder": {
      "en": "Please enter the passkey name or leave it empty to generate a random one",
      "zh": "请输入 Passkey 名称或者留空自动生成"
    },
    "passkey_name": {
      "en": "Passkey Name",
      "zh": "Passkey 名称"
    },
    "passordTip": {
      "en": "The server will only receive the hash value of the password, and will not receive the plaintext password, so it cannot view or retrieve your password. If the administrator enables email verification, you can reset the password in incognito mode",
      "zh": "服务器只会接收到密码的哈希值，不会接收到明文密码，因此无法查看或者找回您的密码, 如果管理员启用了邮件验证您可以在无痕模式重置密码"
    },
    "renamePasskey": {
      "en": "Rename Passkey",
      "zh": "重命名 Passkey"
    },
    "renamePasskeyNamePlaceholder": {
      "en": "Please enter the new passkey name",
      "zh": "请输入新的 Passkey 名称"
    },
    "showPasskeyList": {
      "en": "Show Passkey List",
      "zh": "查看 Passkey 列表"
    },
    "updated_at": {
      "en": "Updated At",
      "zh": "更新时间"
    }
  },
  "views.Header": {
    "subtitle": {
      "en": "SHOTMAIL · Temporary email",
      "zh": "SHOTMAIL · 临时邮箱"
    },
    "admin": {
      "en": "Admin Console",
      "zh": "管理后台"
    },
    "accessHeader": {
      "en": "Access Password",
      "zh": "访问密码"
    },
    "accessTip": {
      "en": "Please enter the correct access password",
      "zh": "请输入站点访问密码"
    },
    "mailbox": {
      "en": "Mailbox",
      "zh": "邮箱"
    },
    "menu": {
      "en": "Menu",
      "zh": "菜单"
    },
    "ok": {
      "en": "OK",
      "zh": "确定"
    },
    "status": {
      "en": "Status",
      "zh": "状态"
    },
    "title": {
      "en": "ShotMail",
      "zh": "闪邮箱"
    },
    "userCenter": {
      "en": "User Center",
      "zh": "用户中心"
    }
  },
  "views.user.BindAddress": {
    "logout": {
      "en": "Logout",
      "zh": "退出登录"
    }
  },
  "views.Admin": {
    "createShort": { "zh": "创建邮箱", "en": "Create" },
    "more": { "zh": "更多", "en": "More" },
    "navigation": { "zh": "管理导航", "en": "Admin navigation" },
    "domainHealth": { "zh": "域名健康", "en": "Domain health" },
    "about": {
      "en": "About",
      "zh": "关于"
    },
    "accessHeader": {
      "en": "Admin Password",
      "zh": "管理员密码"
    },
    "accessTip": {
      "en": "Please enter the admin password",
      "zh": "请输入管理员密码"
    },
    "mailbox_management": {
      "en": "Mailbox Management",
      "zh": "邮箱管理"
    },
    "mailbox_list": {
      "en": "Mailboxes",
      "zh": "邮箱列表"
    },
    "mailbox_create": {
      "en": "Create Email Address",
      "zh": "创建邮箱"
    },
    "mailbox_settings": {
      "en": "Global Mailbox Settings",
      "zh": "全局邮箱设置"
    },
    "adminAccount": {
      "en": "Admin",
      "zh": "管理员"
    },
    "aiExtractSettings": {
      "en": "AI Extract Settings",
      "zh": "AI 提取设置"
    },
    "appearance": {
      "en": "Appearance",
      "zh": "外观"
    },
    "confirm": {
      "en": "Confirm",
      "zh": "确认"
    },
    "database": {
      "en": "Database",
      "zh": "数据库"
    },
    "ipBlacklistSettings": {
      "en": "IP Blacklist",
      "zh": "IP 黑名单"
    },
    "loginMethod": {
      "en": "Login Method",
      "zh": "登录方式"
    },
    "loginViaDisabledCheck": {
      "en": "Disabled Password Check",
      "zh": "已禁用密码检查"
    },
    "loginViaPassword": {
      "en": "Admin Password Login",
      "zh": "管理员密码登录"
    },
    "loginViaUserAdmin": {
      "en": "User Account (Admin Role)",
      "zh": "用户账号（管理员权限）"
    },
    "logout": {
      "en": "Logout",
      "zh": "退出登录"
    },
    "logoutConfirmContent": {
      "en": "Are you sure you want to log out of the admin console?",
      "zh": "确定要退出管理后台吗？"
    },
    "logoutConfirmTitle": {
      "en": "Confirm Logout",
      "zh": "确认退出"
    },
    "logoutSuccess": {
      "en": "Logout successful",
      "zh": "退出成功"
    },
    "mailWebhook": {
      "en": "Mail Webhook",
      "zh": "邮件 Webhook"
    },
    "mails": {
      "en": "Emails",
      "zh": "邮件"
    },
    "maintenance": {
      "en": "Maintenance",
      "zh": "维护"
    },
    "ok": {
      "en": "OK",
      "zh": "确定"
    },
    "qucickSetup": {
      "en": "Quick Setup",
      "zh": "快速设置"
    },
    "redeemCodes": {
      "en": "Redemption Codes",
      "zh": "兑换码"
    },
    "roleAddressConfig": {
      "en": "Role Address Config",
      "zh": "角色地址配置"
    },
    "sendBox": {
      "en": "Sent",
      "zh": "发件箱"
    },
    "sendMail": {
      "en": "Send Mail",
      "zh": "发送邮件"
    },
    "senderAccess": {
      "en": "Sender Access Control",
      "zh": "发件权限控制"
    },
    "statistics": {
      "en": "Statistics",
      "zh": "统计"
    },
    "telegram": {
      "en": "Telegram Bot",
      "zh": "电报机器人"
    },
    "unknow": {
      "en": "Unknown recipients",
      "zh": "无收件人邮件"
    },
    "user": {
      "en": "User",
      "zh": "用户"
    },
    "userOauth2Settings": {
      "en": "Oauth2 Settings",
      "zh": "Oauth2 设置"
    },
    "user_management": {
      "en": "User Management",
      "zh": "用户管理"
    },
    "user_settings": {
      "en": "User Settings",
      "zh": "用户设置"
    },
    "webhookSettings": {
      "en": "Webhook Settings",
      "zh": "Webhook 设置"
    },
    "workerconfig": {
      "en": "Worker Config",
      "zh": "Worker 配置"
    }
  },
  "views.admin.RedeemCodes": {
    "actions": {
      "en": "Actions",
      "zh": "操作"
    },
    "amount": {
      "en": "Sending credits",
      "zh": "发信额度"
    },
    "batchCreate": {
      "en": "Batch Generate",
      "zh": "批量生成"
    },
    "countLimit": {
      "en": "Generate 1-{max} codes at a time.",
      "zh": "每次可生成 1-{max} 个兑换码。"
    },
    "createdResult": {
      "en": "Redemption codes generated: {created}.",
      "zh": "已生成兑换码：{created} 个。"
    },
    "copy": {
      "en": "Copy",
      "zh": "复制"
    },
    "copied": {
      "en": "Redemption code copied",
      "zh": "兑换码已复制"
    },
    "copyFailed": {
      "en": "Unable to copy the redemption code",
      "zh": "复制兑换码失败"
    },
    "delete": {
      "en": "Delete",
      "zh": "删除"
    },
    "deleteConfirm": {
      "en": "Delete this redemption code?",
      "zh": "确定删除这个兑换码吗？"
    },
    "downloadCsv": {
      "en": "Download CSV",
      "zh": "下载 CSV"
    },
    "edit": {
      "en": "Edit",
      "zh": "编辑"
    },
    "emptyPrefix": {
      "en": "No prefix",
      "zh": "无前缀"
    },
    "emptyPrefixTip": {
      "en": "Leave empty to redeem a mailbox without a prefix",
      "zh": "留空即兑换无前缀邮箱地址"
    },
    "enabled": {
      "en": "Enabled",
      "zh": "启用"
    },
    "expiresAt": {
      "en": "Expires at",
      "zh": "有效期至"
    },
    "expired": {
      "en": "Expired",
      "zh": "已过期"
    },
    "export": {
      "en": "Export",
      "zh": "导出"
    },
    "exportLimit": {
      "en": "Export rows (maximum {max})",
      "zh": "导出条数（上限 {max}）"
    },
    "generationCount": {
      "en": "Number to generate",
      "zh": "生成数量"
    },
    "generate": {
      "en": "Generate",
      "zh": "生成"
    },
    "invalidExpiration": {
      "en": "Select a future expiration time",
      "zh": "请选择未来的有效期"
    },
    "invalidPrefix": {
      "en": "Use only letters and digits, up to {max} characters. Leave empty for no prefix.",
      "zh": "前缀仅支持英文字母和数字，最多 {max} 个字符；留空表示无前缀。"
    },
    "roleRequired": {
      "en": "Select a role",
      "zh": "请选择角色"
    },
    "code": {
      "en": "Redemption code",
      "zh": "兑换码"
    },
    "no": {
      "en": "No",
      "zh": "否"
    },
    "prefix": {
      "en": "Address prefix",
      "zh": "地址前缀"
    },
    "redeemedAt": {
      "en": "Redeemed at",
      "zh": "兑换时间"
    },
    "redeemedUser": {
      "en": "Recipient account",
      "zh": "兑换账号"
    },
    "resultAddress": {
      "en": "Redeemed mailbox",
      "zh": "已兑换邮箱"
    },
    "role": {
      "en": "Role",
      "zh": "角色"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "saved": {
      "en": "Saved",
      "zh": "保存成功"
    },
    "search": {
      "en": "Search",
      "zh": "查询"
    },
    "searchPlaceholder": {
      "en": "Search redemption code",
      "zh": "搜索兑换码"
    },
    "targetAddress": {
      "en": "Recipient mailbox",
      "zh": "兑换邮箱"
    },
    "type": {
      "en": "Type",
      "zh": "类型"
    },
    "typeFilter": {
      "en": "Redemption code type",
      "zh": "兑换码类型"
    },
    "typeAddress": {
      "en": "Custom mailbox",
      "zh": "专属邮箱"
    },
    "typeBalance": {
      "en": "Sending credits",
      "zh": "发信额度"
    },
    "typeRole": {
      "en": "Role benefits",
      "zh": "角色权益"
    },
    "valid": {
      "en": "Active",
      "zh": "有效"
    },
    "yes": {
      "en": "Yes",
      "zh": "是"
    }
  },
  "views.User": {
    "address_management": {
      "en": "Mailbox Management",
      "zh": "邮箱管理"
    },
    "bind_address": {
      "en": "Link Email Address",
      "zh": "绑定邮箱地址"
    },
    "send_mail": {
      "en": "Send Mail",
      "zh": "发送邮件"
    },
    "user_mail_box_tab": {
      "en": "Inbox",
      "zh": "收件箱"
    },
    "user_settings": {
      "en": "User Settings",
      "zh": "用户设置"
    }
  },
  "views.user.UserSendBox": {
    "noAddress": {
      "en": "Select a bound email address to continue",
      "zh": "请选择一个已绑定的邮箱地址"
    },
    "sendbox": {
      "en": "Sent",
      "zh": "发件箱"
    }
  },
  "views.user.UserLogin": {
    "cannotForgotPassword": {
      "en": "Mail verification is disabled or register is disabled, cannot reset password, please contact administrator",
      "zh": "未开启邮箱验证或未开启注册功能，无法重置密码，请联系管理员"
    },
    "email": {
      "en": "Account Email",
      "zh": "用户邮箱"
    },
    "forgotPassword": {
      "en": "Forgot Password",
      "zh": "忘记密码"
    },
    "login": {
      "en": "Login",
      "zh": "登录"
    },
    "loginWith": {
      "en": "Login with {provider}",
      "zh": "使用 {provider} 登录"
    },
    "loginWithPasskey": {
      "en": "Login with Passkey",
      "zh": "使用 Passkey 登录"
    },
    "password": {
      "en": "Password",
      "zh": "密码"
    },
    "pleaseCompleteTurnstile": {
      "en": "Please complete turnstile",
      "zh": "请完成人机验证"
    },
    "pleaseInput": {
      "en": "Please enter the account email and password",
      "zh": "请输入用户邮箱和密码"
    },
    "pleaseInputCode": {
      "en": "Please input code",
      "zh": "请输入验证码"
    },
    "pleaseInputEmail": {
      "en": "Please enter the account email",
      "zh": "请输入用户邮箱"
    },
    "pleaseLogin": {
      "en": "Please login",
      "zh": "请登录"
    },
    "register": {
      "en": "Register",
      "zh": "注册"
    },
    "resetPassword": {
      "en": "Reset Password",
      "zh": "重置密码"
    },
    "sendVerificationCode": {
      "en": "Send Verification Code",
      "zh": "发送验证码"
    },
    "verifyCode": {
      "en": "Verification Code",
      "zh": "验证码"
    },
    "verifyCodeSent": {
      "en": "Verification Code Sent, expires in {timeout} seconds",
      "zh": "验证码已发送, {timeout} 秒后失效"
    },
    "waitforVerifyCode": {
      "en": "Wait for {timeout} seconds",
      "zh": "等待{timeout}秒"
    }
  },
  "views.user.UserBar": {
    "starReward": { "zh": "领取邮箱解限码", "en": "Get an address unlock code" },
    "unlimited": { "zh": "邮箱数量已永久解限", "en": "Unlimited addresses" },
    "currentUser": {
      "en": "Current User",
      "zh": "当前用户"
    },
    "fetchUserSettingsError": {
      "en": "Login password is invalid or account not exist, it may be network connection issue, please try again later.",
      "zh": "登录信息已过期或账号不存在，也可能是网络连接异常，请稍后再尝试。"
    }
  },
  "views.user.QuickAddress": {
    "noDomains": { "zh": "暂无可创建邮箱的域名，请稍后重试。", "en": "No domains are available for new addresses. Please try again later." },
    "generate": { "en": "Generate temporary address", "zh": "一键生成临时邮箱" },
    "created": { "en": "Address created", "zh": "邮箱已生成" },
    "copy": { "en": "Copy address", "zh": "复制邮箱" },
    "copyPassword": { "en": "Copy password", "zh": "复制密码" },
    "copied": { "en": "Copied", "zh": "已复制" },
    "openInbox": { "en": "Open inbox", "zh": "打开收件箱" },
    "password": { "en": "Address password (save it)", "zh": "邮箱密码（请保存）" },
  },
  "views.user.AddressManagement": {
    "title": {"zh": "我的邮箱", "en": "My mailboxes"},
    "cancel": {"zh": "取消", "en": "Cancel"},
    "more": {"zh": "更多", "en": "More"},
    "emptyAddress": {
      "en": "No linked addresses yet",
      "zh": "还没有绑定邮箱"
    },
    "emptySearch": {
      "en": "No matching addresses",
      "zh": "没有找到匹配的邮箱"
    },
    "expires_at": {
      "en": "Expires At",
      "zh": "过期时间"
    },
    "neverExpires": {
      "en": "Never",
      "zh": "永不过期"
    },
    "unbindPasswordTip": {
      "en": "Save the mailbox password before unlinking so you can log in again.",
      "zh": "解绑前请保存邮箱密码，以便之后重新登录。"
    },
    "actions": {
      "en": "Actions",
      "zh": "操作"
    },
    "addressQueryTip": {
      "en": "Leave blank to query all email addresses",
      "zh": "留空查询所有邮箱地址"
    },
    "address": {
      "en": "Mailboxes",
      "zh": "邮箱列表"
    },
    "openMailbox": {
      "en": "Open Mailbox",
      "zh": "进入邮箱"
    },
    "query": {
      "en": "Query",
      "zh": "查询"
    },
    "create_or_bind": {
      "en": "Add Mailbox",
      "zh": "添加邮箱"
    },
    "mail_count": {"zh": "收件数", "en": "Received"},
    "itemCount": {
      "en": "Total",
      "zh": "总数"
    },
    "invalidQuery": {
      "en": "Search term must be at most 100 characters and cannot contain % or _",
      "zh": "搜索词最长 100 个字符，且不能包含 % 或 _"
    },
    "emailAddress": {
      "en": "Email Address",
      "zh": "邮箱地址"
    },
    "send_count": {"zh": "发送数", "en": "Sent"},
    "success": {
      "en": "success",
      "zh": "成功"
    },
    "targetUserEmail": {
      "en": "Target User Email",
      "zh": "目标用户邮箱"
    },
    "transferAddress": {
      "en": "Transfer Mailbox",
      "zh": "转移邮箱"
    },
    "transferAddressTip": {
      "en": "Transfer address to another user will remove the address from your account and transfer it to another user. Are you sure to transfer the address?",
      "zh": "转移地址到其他用户将会从你的账户中移除此地址并转移给其他用户。确定要转移地址吗？"
    },
    "unbindAddress": {
      "en": "Unlink Mailbox",
      "zh": "解绑邮箱"
    },
    "unbindAddressTip": {
      "en": "Before unbinding, please switch to this email address and save the email address credential.",
      "zh": "解绑前请切换到此邮箱地址并保存邮箱地址凭证。"
    }
  },
  "views.index.AccountSettings": {
    "changePassword": {
      "en": "Change Mailbox Password",
      "zh": "修改邮箱密码"
    },
    "clearInbox": {
      "en": "Clear Inbox",
      "zh": "清空收件箱"
    },
    "clearInboxConfirm": {
      "en": "Are you sure to clear all emails in your inbox?",
      "zh": "确定要清空你收件箱中的所有邮件吗？"
    },
    "clearSentItems": {
      "en": "Clear Sent Items",
      "zh": "清空发件箱"
    },
    "clearSentItemsConfirm": {
      "en": "Are you sure to clear all emails in your sent items?",
      "zh": "确定要清空你发件箱中的所有邮件吗？"
    },
    "confirmPassword": {
      "en": "Confirm Password",
      "zh": "确认密码"
    },
    "deleteMailbox": {
      "en": "Delete Mailbox",
      "zh": "删除邮箱"
    },
    "deleteAccountConfirm": {
      "en": "Are you sure you want to delete this email address and all of its emails? This does not delete your user account.",
      "zh": "确定要删除当前邮箱地址及其中的所有邮件吗？此操作不会删除你的用户账号。"
    },
    "logout": {
      "en": "Log Out of Mailbox",
      "zh": "退出邮箱登录"
    },
    "logoutConfirm": {
      "en": "Are you sure you want to log out of the current email address?",
      "zh": "确定要退出当前邮箱地址的登录吗？"
    },
    "newPassword": {
      "en": "New Password",
      "zh": "新密码"
    },
    "passwordChanged": {
      "en": "Password changed successfully",
      "zh": "密码修改成功"
    },
    "passwordMismatch": {
      "en": "Passwords do not match",
      "zh": "密码不匹配"
    },
    "showAddressCredential": {
      "en": "Credentials & Connection Methods",
      "zh": "地址凭证与连接方式"
    },
    "showSessionToken": {
      "en": "View Session Token",
      "zh": "查看当前会话 Token"
    },
    "success": {
      "en": "Success",
      "zh": "成功"
    }
  },
  "views.user.UserOauth2Callback": {
    "codeNotFound": {
      "en": "code not found",
      "zh": "未找到授权码"
    },
    "logging": {
      "en": "Logging in...",
      "zh": "登录中..."
    },
    "stateNotMatch": {
      "en": "state not match",
      "zh": "state 不匹配"
    }
  },
  "views.index.Attachment": {
    "action": {
      "en": "Action",
      "zh": "操作"
    },
    "delete": {
      "en": "Delete",
      "zh": "删除"
    },
    "deleteConfirm": {
      "en": "Are you sure to delete this attachment?",
      "zh": "确定要删除此附件吗？"
    },
    "deleteSuccess": {
      "en": "Deleted successfully",
      "zh": "删除成功"
    },
    "download": {
      "en": "Download",
      "zh": "下载"
    }
  },
  "views.index.AutoReply": {
    "autoReply": {
      "en": "Auto Reply",
      "zh": "自动回复"
    },
    "enableAutoReply": {
      "en": "Enable Auto Reply",
      "zh": "启用自动回复"
    },
    "name": {
      "en": "Name",
      "zh": "名称"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "settings": {
      "en": "Settings",
      "zh": "设置"
    },
    "sourcePrefix": {
      "en": "Sender Filter",
      "zh": "发件人过滤"
    },
    "sourcePrefixPlaceholder": {
      "en": "Empty=all, prefix match, or /regex/",
      "zh": "留空=全部匹配，前缀匹配，或 /正则/"
    },
    "subject": {
      "en": "Subject",
      "zh": "主题"
    },
    "success": {
      "en": "Success",
      "zh": "成功"
    }
  },
  "views.index.SendMail": {
    "balanceUnavailable": {
      "en": "No send balance for this address",
      "zh": "当前地址暂无发信额度"
    },
    "composeMail": {
      "en": "Compose email",
      "zh": "写邮件"
    },
    "content": {
      "en": "Content",
      "zh": "内容"
    },
    "contentEmpty": {
      "en": "Content is empty",
      "zh": "内容不能为空"
    },
    "contentPlaceholder": {
      "en": "Write your message...",
      "zh": "输入邮件正文..."
    },
    "draftSaved": {
      "en": "Draft saved in this browser",
      "zh": "草稿已保存在当前浏览器"
    },
    "edit": {
      "en": "Edit",
      "zh": "编辑"
    },
    "fromName": {
      "en": "Your Name and Address, leave Name blank to use email address",
      "zh": "你的名称和地址，名称不填写则使用邮箱地址"
    },
    "html": {
      "en": "HTML",
      "zh": "HTML"
    },
    "options": {
      "en": "Options",
      "zh": "选项"
    },
    "preview": {
      "en": "Preview",
      "zh": "预览"
    },
    "requestAccess": {
      "en": "Request send access",
      "zh": "申请发信权限"
    },
    "requestAccessTip": {
      "en": "Send permission and balance are managed separately for each email address. The current address, {address}, has no available balance. Request permission for this address or contact the admin.",
      "zh": "发信权限和额度按邮箱地址独立管理。当前地址 {address} 暂无可用额度，请为此地址申请发信权限或联系管理员。"
    },
    "requestSuccess": {
      "en": "Send permission requested for the current address",
      "zh": "已为当前地址提交发信权限申请"
    },
    "recipientAddress": {
      "en": "Recipient address",
      "zh": "收件人邮箱"
    },
    "recipientName": {
      "en": "Recipient name (optional)",
      "zh": "收件人名称（可选）"
    },
    "rich text": {
      "en": "Rich Text",
      "zh": "富文本"
    },
    "send": {
      "en": "Send",
      "zh": "发送"
    },
    "send_balance": {
      "en": "Current Address Send Balance",
      "zh": "当前地址剩余发信额度"
    },
    "senderAddress": {
      "en": "Sender address",
      "zh": "发件邮箱"
    },
    "senderName": {
      "en": "Sender name (optional)",
      "zh": "发件人名称（可选）"
    },
    "subject": {
      "en": "Subject",
      "zh": "主题"
    },
    "subjectEmpty": {
      "en": "Subject is empty",
      "zh": "主题不能为空"
    },
    "successSend": {
      "en": "Please check your sendbox. If failed, please check your balance or try again later.",
      "zh": "请查看您的发件箱, 如果失败, 请检查您的余额或稍后重试。"
    },
    "text": {
      "en": "Text",
      "zh": "纯文本"
    },
    "toMailEmpty": {
      "en": "Recipient address is empty",
      "zh": "收件人地址不能为空"
    },
    "toName": {
      "en": "Recipient Name and Address, leave Name blank to use email address",
      "zh": "收件人名称和地址，名称不填写则使用邮箱地址"
    },
    "tooLarge": {
      "en": "Too large file, please upload file less than 1MB.",
      "zh": "文件过大, 请上传小于1MB的文件。"
    }
  },
  "views.index.SimpleIndex": {
    "mailboxSettings": {
      "en": "Mailbox Settings",
      "zh": "邮箱设置"
    },
    "addressCopied": {
      "en": "Address copied successfully",
      "zh": "地址复制成功"
    },
    "addressCredential": {
      "en": "Mail Address Credential",
      "zh": "邮箱地址凭证"
    },
    "addressCredentialTip": {
      "en": "Please copy the Mail Address Credential and you can use it to login",
      "zh": "请复制邮箱地址凭证，你可以使用它登录你的邮箱。"
    },
    "copyAddress": {
      "en": "Copy",
      "zh": "复制"
    },
    "deleteSuccess": {
      "en": "Mail deleted successfully",
      "zh": "邮件删除成功"
    },
    "exitSimpleIndex": {
      "en": "Exit Simple",
      "zh": "退出极简"
    },
    "mailCount": {
      "en": "{current} / {total} emails",
      "zh": "{current} / {total} 封邮件"
    },
    "nextPage": {
      "en": "Next",
      "zh": "下一页"
    },
    "noMails": {
      "en": "No mails found",
      "zh": "暂无邮件"
    },
    "prevPage": {
      "en": "Previous",
      "zh": "上一页"
    },
    "readStatusUpdated": {
      "en": "Read status updated",
      "zh": "已读状态已更新"
    },
    "refreshAfter": {
      "en": "Refresh After {msg} Seconds",
      "zh": "{msg}秒后刷新"
    },
    "refreshMails": {
      "en": "Refresh",
      "zh": "刷新"
    },
    "refreshSuccess": {
      "en": "Mails refreshed successfully",
      "zh": "邮件刷新成功"
    }
  },
  "views.index.TelegramAddress": {
    "actions": {
      "en": "Actions",
      "zh": "操作"
    },
    "address": {
      "en": "Address",
      "zh": "地址"
    },
    "bind": {
      "en": "Bind",
      "zh": "绑定"
    },
    "bindAddressSuccess": {
      "en": "Bind Address Success",
      "zh": "绑定地址成功"
    },
    "changeMailAddress": {
      "en": "Change Mail Address",
      "zh": "切换邮箱地址"
    },
    "success": {
      "en": "success",
      "zh": "成功"
    },
    "unbindMailAddress": {
      "en": "Unbind Mail Address",
      "zh": "解绑邮箱地址"
    }
  },
  "views.index.HomeSections": {
    "pause": {"zh": "暂停滚动", "en": "Pause scrolling"},
    "play": {"zh": "继续滚动", "en": "Resume scrolling"},
    "collapse": {"zh": "收起", "en": "Show less"},
    "showAll": {"zh": "查看全部（{count}）", "en": "Show all ({count})"},
    "stepsTitle": {
      "en": "Get your code in 3 steps",
      "zh": "三步收到验证码"
    },
    "step1Title": {
      "en": "Generate an address",
      "zh": "生成邮箱"
    },
    "step1Desc": {
      "en": "Create a temporary address or sign in to an existing inbox.",
      "zh": "创建临时地址，或登录已有邮箱。"
    },
    "step2Title": {
      "en": "Paste it at sign-up",
      "zh": "复制到注册页"
    },
    "step2Desc": {
      "en": "Copy the address into the website you are registering on.",
      "zh": "把临时地址填到网站的注册表单里。"
    },
    "step3Title": {
      "en": "Come back for the code",
      "zh": "查收验证码"
    },
    "step3Desc": {
      "en": "Open the email and click the detected code to copy it.",
      "zh": "打开验证邮件，点一下验证码即可复制。"
    },
    "featuresTitle": {
      "en": "Why ShotMail",
      "zh": "为什么用闪邮箱"
    },
    "featureDomainsTitle": {
      "en": "Multiple domains",
      "zh": "多域名可选"
    },
    "featureDomainsDesc": {"zh": "按用途选择不同的邮箱后缀。", "en": "Choose a domain for each address."},
    "featureCodeTitle": {
      "en": "One-click code extraction",
      "zh": "验证码一键提取"
    },
    "featureCodeDesc": {"zh": "直接从邮件列表复制验证码。", "en": "Copy verification codes straight from the inbox."},
    "featurePrivacyTitle": {
      "en": "Protect your real inbox",
      "zh": "保护真实邮箱"
    },
    "featurePrivacyDesc": {"zh": "注册新服务时隐藏常用邮箱。", "en": "Keep your personal address private when signing up."},
    "featureTgTitle": {
      "en": "Telegram community",
      "zh": "Telegram 社群"
    },
    "featureTgDesc": {"zh": "加入社群，获取更新和帮助。", "en": "Join the group for updates and support."},
    "faqTitle": {
      "en": "FAQ",
      "zh": "常见问题"
    },
    "faq1Q": {
      "en": "Why did I not receive the email?",
      "zh": "为什么没收到邮件？"
    },
    "faq1A": {
      "en": "First tap Refresh. Some websites block temporary email domains; generate an address on another domain and try again. Also double-check the address you entered.",
      "zh": "先点刷新看一下。有些网站会拦截临时邮箱域名，可以换一个域名重新生成地址再试；也请检查地址有没有填错。"
    },
    "faq2Q": {
      "en": "Does the address expire?",
      "zh": "邮箱地址会过期吗？"
    },
    "faq2A": {
      "en": "If expiry is enabled, an address with a deadline stops accepting mail at that time. Use a long-term email for important accounts.",
      "zh": "启用过期功能后，设有期限的邮箱到期即停止收信。重要账号请绑定自己的常用邮箱。"
    },
    "faq3Q": {
      "en": "How long is mail kept?",
      "zh": "邮件会保存多久？"
    },
    "faq3A": {
      "en": "Mail is stored on the server for you to read here. Save anything important locally; a temporary inbox is not meant for long-term archiving.",
      "zh": "邮件保存在服务器上供你查看。重要邮件请及时保存到本地，临时邮箱不适合长期存档。"
    },
    "faq4Q": {
      "en": "Is it free?",
      "zh": "需要付费吗？"
    },
    "faq4A": {
      "en": "ShotMail is free to use. Log in, generate an address, and start receiving mail.",
      "zh": "免费使用。登录后即可生成地址收信。"
    }
  },
  "views.index.AddressBar": {
    "headline": { "zh": "临时邮箱，", "en": "Temporary email," },
    "highlight": { "zh": "随用随取", "en": "on demand" },
    "intro": { "zh": "用独立地址注册网站、接收验证码，保护你的常用邮箱。", "en": "Use a separate inbox for sign-ups and verification codes. Keep your everyday address private." },
    "addressLabel": {
      "en": "Temporary email address",
      "zh": "临时邮箱地址"
    },
    "currentDomain": {
      "en": "Current domain",
      "zh": "当前域名"
    },
    "addressNote": {
      "en": "Paste this address into the signup form and check this inbox for the verification code.",
      "zh": "把地址填到注册页面，在这里查收验证码。"
    },
    "addressCredential": {
      "en": "Mail Address Credential",
      "zh": "邮箱地址凭证"
    },
    "addressCredentialTip": {
      "en": "Please copy the Mail Address Credential and you can use it to login to your email account.",
      "zh": "请复制邮箱地址凭证，你可以使用它登录你的邮箱。"
    },
    "addressManage": {
      "en": "Mailbox Management",
      "zh": "邮箱管理"
    },
    "addressPassword": {
      "en": "Mailbox Password",
      "zh": "邮箱密码"
    },
    "fetchAddressError": {
      "en": "Mail address credential is invalid or account not exist, it may be network connection issue, please try again later.",
      "zh": "邮箱地址凭证无效或邮箱地址不存在，也可能是网络连接异常，请稍后再尝试。"
    },
    "linkWithAddressCredential": {
      "en": "Open to auto login email link",
      "zh": "打开即可自动登录邮箱的链接"
    },
    "ok": {
      "en": "OK",
      "zh": "确定"
    },
    "userCenter": {
      "en": "User Center",
      "zh": "用户中心"
    }
  },
  "views.admin.SendBox": {
    "query": {
      "en": "Query",
      "zh": "查询"
    },
    "queryTip": {
      "en": "Please input address to query, leave blank to query all",
      "zh": "请输入地址查询, 留空则查询所有"
    }
  },
  "views.admin.AiExtractSettings": {
    "allowList": {
      "en": "Address Allowlist (Enter address and press Enter, wildcards supported)",
      "zh": "地址白名单 (请输入地址并回车，支持通配符)"
    },
    "allowListTip": {
      "en": "Wildcard * matches any characters, e.g. *{'@'}example.com matches all addresses under example.com domain",
      "zh": "通配符 * 可匹配任意字符，如 *{'@'}example.com 可匹配 example.com 域名下的所有地址"
    },
    "disabledTip": {
      "en": "When disabled, AI extraction will process all email addresses",
      "zh": "未启用时，所有邮箱地址都可使用 AI 提取功能"
    },
    "enableAllowList": {
      "en": "Enable Address Allowlist",
      "zh": "启用地址白名单"
    },
    "enableAllowListTip": {
      "en": "When enabled, AI extraction will only process emails sent to addresses in the allowlist",
      "zh": "启用后，AI 提取功能仅对白名单中的邮箱地址生效"
    },
    "manualInputPrompt": {
      "en": "Type and press Enter to add",
      "zh": "输入后按回车键添加"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "successTip": {
      "en": "Success",
      "zh": "成功"
    },
    "title": {
      "en": "AI Email Extraction Settings",
      "zh": "AI 邮件提取设置"
    }
  },
  "views.admin.SendMail": {
    "adminComposeTip": {
      "en": "Send from a configured email address",
      "zh": "使用已配置的邮箱地址发信"
    },
    "composeMail": {
      "en": "Compose email",
      "zh": "写邮件"
    },
    "content": {
      "en": "Content",
      "zh": "内容"
    },
    "contentEmpty": {
      "en": "Content is empty",
      "zh": "内容不能为空"
    },
    "contentPlaceholder": {
      "en": "Write your message...",
      "zh": "输入邮件正文..."
    },
    "draftSaved": {
      "en": "Draft saved in this browser",
      "zh": "草稿已保存在当前浏览器"
    },
    "edit": {
      "en": "Edit",
      "zh": "编辑"
    },
    "fromMailEmpty": {
      "en": "Sender address is empty",
      "zh": "发件人地址不能为空"
    },
    "fromName": {
      "en": "Your Name and Address, leave Name blank to use email address",
      "zh": "你的名称和地址，名称不填写则使用邮箱地址"
    },
    "html": {
      "en": "HTML",
      "zh": "HTML"
    },
    "options": {
      "en": "Options",
      "zh": "选项"
    },
    "preview": {
      "en": "Preview",
      "zh": "预览"
    },
    "recipientAddress": {
      "en": "Recipient address",
      "zh": "收件人邮箱"
    },
    "recipientName": {
      "en": "Recipient name (optional)",
      "zh": "收件人名称（可选）"
    },
    "rich text": {
      "en": "Rich Text",
      "zh": "富文本"
    },
    "send": {
      "en": "Send",
      "zh": "发送"
    },
    "senderAddress": {
      "en": "Sender address",
      "zh": "发件邮箱"
    },
    "senderName": {
      "en": "Sender name (optional)",
      "zh": "发件人名称（可选）"
    },
    "subject": {
      "en": "Subject",
      "zh": "主题"
    },
    "subjectEmpty": {
      "en": "Subject is empty",
      "zh": "主题不能为空"
    },
    "successSend": {
      "en": "Please check your sendbox. If failed, please try again later.",
      "zh": "请查看您的发件箱, 如果失败, 请检查稍后重试。"
    },
    "text": {
      "en": "Text",
      "zh": "纯文本"
    },
    "toMailEmpty": {
      "en": "Recipient address is empty",
      "zh": "收件人地址不能为空"
    },
    "toName": {
      "en": "Recipient Name and Address, leave Name blank to use email address",
      "zh": "收件人名称和地址，名称不填写则使用邮箱地址"
    },
    "tooLarge": {
      "en": "Too large file, please upload file less than 1MB.",
      "zh": "文件过大, 请上传小于1MB的文件。"
    }
  },
  "views.admin.Account": {
    "search": { "zh": "搜索邮箱地址", "en": "Search address" },
    "perPage": { "zh": "{value} / 页", "en": "{value} / page" },
    "pageSize": { "zh": "每页条数", "en": "Page size" },
    "sort": { "zh": "排序方式", "en": "Sort by" },
    "reverseOrder": { "zh": "切换排序方向", "en": "Reverse sort order" },
    "expires_at": {
      "en": "Expires At",
      "zh": "过期时间"
    },
    "neverExpires": {
      "en": "Never",
      "zh": "永不过期"
    },
    "actions": {
      "en": "Actions",
      "zh": "操作"
    },
    "addressCredential": {
      "en": "Mail Address Credential",
      "zh": "邮箱地址凭证"
    },
    "addressCredentialTip": {
      "en": "Please copy the Mail Address Credential and you can use it to login to your email account.",
      "zh": "请复制邮箱地址凭证，你可以使用它登录你的邮箱。"
    },
    "addressQueryTip": {
      "en": "Leave blank to query all email addresses",
      "zh": "留空查询所有邮箱地址"
    },
    "clearInbox": {
      "en": "Clear Inbox",
      "zh": "清空收件箱"
    },
    "clearInboxTip": {
      "en": "Are you sure to clear inbox for this email?",
      "zh": "确定要清空这个邮箱的收件箱吗？"
    },
    "clearSentItems": {
      "en": "Clear Sent Items",
      "zh": "清空发件箱"
    },
    "clearSentItemsTip": {
      "en": "Are you sure to clear sent items for this email?",
      "zh": "确定要清空这个邮箱的发件箱吗？"
    },
    "created_at": {
      "en": "Created At",
      "zh": "创建时间"
    },
    "delete": {
      "en": "Delete",
      "zh": "删除"
    },
    "deleteMailbox": {
      "en": "Delete Mailbox",
      "zh": "删除邮箱"
    },
    "deleteTip": {
      "en": "Are you sure you want to delete this mailbox?",
      "zh": "确定要删除这个邮箱吗？"
    },
    "itemCount": {
      "en": "Total",
      "zh": "总数"
    },
    "mail_count": {
      "en": "Mail Count",
      "zh": "邮件数量"
    },
    "multiClearInbox": {
      "en": "Multi Clear Inbox",
      "zh": "批量清空收件箱"
    },
    "multiClearInboxTip": {
      "en": "Are you sure to clear inbox for selected addresses?",
      "zh": "确定要清空选中邮箱的收件箱吗？"
    },
    "multiClearSentItems": {
      "en": "Multi Clear Sent Items",
      "zh": "批量清空发件箱"
    },
    "multiClearSentItemsTip": {
      "en": "Are you sure to clear sent items for selected addresses?",
      "zh": "确定要清空选中邮箱的发件箱吗？"
    },
    "multiDelete": {
      "en": "Multi Delete",
      "zh": "批量删除"
    },
    "multiDeleteTip": {
      "en": "Are you sure to delete selected addresses?",
      "zh": "确定要删除选中的邮箱吗？"
    },
    "emailAddress": {
      "en": "Email Address",
      "zh": "邮箱地址"
    },
    "newPassword": {
      "en": "New Password",
      "zh": "新密码"
    },
    "passwordResetSuccess": {
      "en": "Password reset successfully",
      "zh": "密码重置成功"
    },
    "pleaseSelectAddress": {
      "en": "Please select a mailbox",
      "zh": "请选择邮箱"
    },
    "query": {
      "en": "Query",
      "zh": "查询"
    },
    "resetPassword": {
      "en": "Reset Password",
      "zh": "重置密码"
    },
    "selectAll": {
      "en": "Select page",
      "zh": "全选本页"
    },
    "selectedItems": {
      "en": "Selected",
      "zh": "已选择"
    },
    "send_count": {
      "en": "Send Count",
      "zh": "发送数量"
    },
    "showCredential": {
      "en": "Show Mail Address Credential",
      "zh": "查看邮箱地址凭证"
    },
    "source_meta": {
      "en": "Source",
      "zh": "来源"
    },
    "success": {
      "en": "Success",
      "zh": "成功"
    },
    "unselectAll": {
      "en": "Unselect All",
      "zh": "取消全选"
    },
    "updated_at": {
      "en": "Update At",
      "zh": "更新时间"
    },
    "viewMails": {
      "en": "View Mails",
      "zh": "查看邮件"
    },
    "viewSendBox": {
      "en": "View SendBox",
      "zh": "查看发件箱"
    }
  },
  "views.admin.UserOauth2Settings": {
    "addOauth2": {
      "en": "Add Oauth2",
      "zh": "添加 Oauth2"
    },
    "delete": {
      "en": "Delete",
      "zh": "删除"
    },
    "enable": {
      "en": "Enable",
      "zh": "启用"
    },
    "enableEmailFormat": {
      "en": "Enable Email Format",
      "zh": "启用邮箱格式转换"
    },
    "enableMailAllowList": {
      "en": "Enable Mail Address Allow List(Manually enterable)",
      "zh": "启用邮件地址白名单(可手动输入, 回车增加)"
    },
    "icon": {
      "en": "Icon (SVG, please ensure trusted source)",
      "zh": "图标 (SVG, 请确保来源可信)"
    },
    "iconPreview": {
      "en": "Preview",
      "zh": "预览"
    },
    "mailAllowList": {
      "en": "Mail Address Allow List",
      "zh": "邮件地址白名单"
    },
    "manualInputPrompt": {
      "en": "Type and press Enter to add",
      "zh": "输入后按回车键添加"
    },
    "name": {
      "en": "Name",
      "zh": "名称"
    },
    "oauth2Type": {
      "en": "Oauth2 Type",
      "zh": "Oauth2 类型"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "successTip": {
      "en": "Save Success",
      "zh": "保存成功"
    },
    "tip": {
      "en": "Third-party login will automatically use the user's email to register an account (the same email will be regarded as the same account), this account is the same as the registered account, and you can also set the password through the forget password",
      "zh": "第三方登录会自动使用用户邮箱注册账号(邮箱相同将视为同一账号), 此账号和注册的账号相同, 也可以通过忘记密码设置密码"
    },
    "userEmailFormat": {
      "en": "Email Regex Pattern",
      "zh": "邮箱正则表达式"
    },
    "userEmailFormatTip": {
      "en": "Use regex to transform email. Example: ^(.+)@old\\.com$ with $1@new.com",
      "zh": "使用正则转换邮箱。示例: ^(.+)@old\\.com$ 配合 $1@new.com"
    },
    "userEmailReplace": {
      "en": "Replace Template",
      "zh": "替换模板"
    }
  },
  "views.admin.Statistics": {
    "refresh": { "en": "Refresh", "zh": "刷新" },
    "dateRange": { "en": "Time range", "zh": "时间范围" },
    "days7": { "en": "Last 7 days", "zh": "近 7 天" },
    "days30": { "en": "Last 30 days", "zh": "近 30 天" },
    "today": { "en": "Today", "zh": "今天" },
    "rangeLimit": { "en": "Select a range of up to 30 days.", "zh": "单次最多查看 30 天，请缩小日期范围。" },
    "rangeHelp": { "en": "Up to 30 days", "zh": "最多 30 天" },
    "applyRange": { "en": "Apply", "zh": "应用" },
    "received": { "en": "Incoming mail", "zh": "接收邮件数" },
    "newAddresses": { "en": "Mailboxes created", "zh": "邮箱创建数" },
    "sent": { "en": "Outgoing mail", "zh": "发送邮件数" },
    "newUsers": { "en": "User registrations", "zh": "用户注册数" },
    "chartLabel": { "en": "{title}: {count}", "zh": "{title}：{count}" },
    "loadError": { "en": "Could not load statistics. Try refreshing.", "zh": "统计加载失败，请刷新重试。" },
    "activeAddressCount7days": { "en": "Active mailboxes (7 days)", "zh": "7 天活跃邮箱" },
    "activeAddressCount30days": { "en": "Active mailboxes (30 days)", "zh": "30 天活跃邮箱" },
    "activeUserCount7days": { "en": "Active users (7 days)", "zh": "7 天活跃用户" },
    "activeUserCount30days": { "en": "Active users (30 days)", "zh": "30 天活跃用户" },
    "addressCount": {
      "en": "Total mailboxes",
      "zh": "邮箱总数"
    },
    "mailCount": {
      "en": "Total mail",
      "zh": "邮件总数"
    },
    "sendMailCount": {
      "en": "Total sent",
      "zh": "发件总数"
    },
    "userCount": {
      "en": "Total users",
      "zh": "用户总数"
    }
  },
  "views.admin.SenderAccess": {
    "action": {
      "en": "Action",
      "zh": "操作"
    },
    "address": {
      "en": "Email Address",
      "zh": "邮箱地址"
    },
    "balance": {
      "en": "Balance",
      "zh": "余额"
    },
    "created_at": {
      "en": "Created At",
      "zh": "创建时间"
    },
    "delete": {
      "en": "Delete",
      "zh": "删除"
    },
    "deleteTip": {
      "en": "Are you sure to delete this?",
      "zh": "确定删除吗？"
    },
    "disable": {
      "en": "Disable",
      "zh": "禁用"
    },
    "enable": {
      "en": "Enable",
      "zh": "启用"
    },
    "is_enabled": {
      "en": "Is Enabled",
      "zh": "是否启用"
    },
    "itemCount": {
      "en": "itemCount",
      "zh": "总数"
    },
    "modalTip": {
      "en": "Please input the sender balance",
      "zh": "请输入发件额度"
    },
    "modify": {
      "en": "Modify",
      "zh": "修改"
    },
    "ok": {
      "en": "OK",
      "zh": "确定"
    },
    "query": {
      "en": "Query",
      "zh": "查询"
    },
    "success": {
      "en": "Success",
      "zh": "成功"
    }
  },
  "views.index.LocalAddress": {
    "loginMethod": {
      "en": "Login Method",
      "zh": "登录方式"
    },
    "actions": {
      "en": "Actions",
      "zh": "操作"
    },
    "address": {
      "en": "Address",
      "zh": "地址"
    },
    "bindAddressSuccess": {
      "en": "Bind Address Success",
      "zh": "绑定地址成功"
    },
    "changeMailAddress": {
      "en": "Change Mail Address",
      "zh": "切换邮箱地址"
    },
    "create_or_bind": {
      "en": "Create or Bind",
      "zh": "创建或绑定"
    },
    "success": {
      "en": "success",
      "zh": "成功"
    },
    "tip": {
      "en": "These addresses are stored in your browser, maybe loss if you clear the browser cache.",
      "zh": "这些地址存储在您的浏览器中，如果您清除浏览器缓存，可能会丢失。"
    },
    "unbindMailAddress": {
      "en": "Unbind Mail Address credential",
      "zh": "解绑邮箱地址"
    }
  },
  "views.admin.DatabaseManager": {
    "code_db_version": {
      "en": "Code Needed DB Version",
      "zh": "需要的数据库版本"
    },
    "current_db_version": {
      "en": "Current DB Version",
      "zh": "当前数据库版本"
    },
    "current_database_size": {
      "en": "Current Database Size",
      "zh": "当前数据库大小"
    },
    "free_plan": {
      "en": "Free",
      "zh": "Free"
    },
    "init": {
      "en": "Initialize Database",
      "zh": "初始化数据库"
    },
    "initializationSuccess": {
      "en": "Database initialized successfully",
      "zh": "数据库初始化成功"
    },
    "migration": {
      "en": "Migrate Database",
      "zh": "升级数据库 Schema"
    },
    "migrationSuccess": {
      "en": "Database migrated successfully",
      "zh": "数据库升级成功"
    },
    "need_initialization_tip": {
      "en": "Database initialization is required. Please initialize the database.",
      "zh": "需要初始化数据库，请初始化数据库"
    },
    "need_migration_tip": {
      "en": "Database migration is required. Please migrate the database.",
      "zh": "需要迁移数据库，请迁移数据库"
    },
    "paid_plan": {
      "en": "Workers Paid",
      "zh": "Workers Paid"
    },
    "plan": {
      "en": "Workers Plan",
      "zh": "Workers 套餐"
    },
    "plan_placeholder": {
      "en": "Select your Cloudflare Workers plan",
      "zh": "请选择 Cloudflare Workers 套餐"
    },
    "planSaved": {
      "en": "Workers plan saved",
      "zh": "Workers 套餐已保存"
    },
    "single_database_limit": {
      "en": "Database Capacity Limit",
      "zh": "数据库容量上限"
    },
    "storage_description": {
      "en": "Compare the current database size with your plan limits.",
      "zh": "将当前数据库大小与套餐容量上限进行对比"
    },
    "storage_tip": {
      "en": "Usage is calculated from the current database size and the selected plan limit.",
      "zh": "使用率按当前数据库大小与所选套餐的数据库容量上限计算。"
    },
    "storage_title": {
      "en": "D1 Storage Capacity",
      "zh": "D1 存储容量"
    },
    "storage_usage": {
      "en": "Capacity Usage",
      "zh": "容量使用率"
    },
    "unavailable": {
      "en": "Unavailable",
      "zh": "暂不可用"
    }
  },
  "views.admin.DomainHealth": {
    "title": { "zh": "域名健康与防滥用", "en": "Domain health and abuse prevention" },
    "refresh": { "zh": "刷新", "en": "Refresh" },
    "check": { "zh": "检查 MX", "en": "Check MX" },
    "checked": { "zh": "本次检查了 {count} 个域名", "en": "Checked {count} domains" },
    "alertFailed": { "zh": "已保存检查结果，Telegram 告警发送失败", "en": "Results saved. Telegram alert failed." },
    "summary": { "zh": "{active} / {total} 个域名开放创建", "en": "{active} of {total} domains open for new addresses" },
    "hint": { "zh": "每次优先检查最久未检查的 20 个域名。暂停仅影响新建邮箱及其子域名，已有邮箱仍可收信。", "en": "Each run checks up to 20 domains, oldest checks first. Pausing blocks new addresses on the domain and its subdomains. Existing mailboxes still receive mail." },
    "active": { "zh": "开放创建", "en": "Open" },
    "paused": { "zh": "暂停创建", "en": "Paused" },
    "pending": { "zh": "尚未检查", "en": "Unchecked" },
    "unknown": { "zh": "查询失败", "en": "Lookup failed" },
    "ok": { "zh": "已配置", "en": "Configured" },
    "missing": { "zh": "无 MX 记录", "en": "No MX record" },
    "nullMx": { "zh": "明确拒收邮件", "en": "Null MX" },
    "nxdomain": { "zh": "域名不存在", "en": "Domain does not exist" },
    "lastCheck": { "zh": "上次检查", "en": "Last check" },
    "received": { "zh": "24 小时留存邮件", "en": "Retained in 24 h" },
    "latest": { "zh": "24 小时内最近收信", "en": "Last mail in 24 h" },
    "manualPause": { "zh": "手动暂停创建", "en": "Pause manually" },
    "monitoring": { "zh": "检查与告警", "en": "Monitoring and alerts" },
    "scheduled": { "zh": "随 Worker 定时任务检查 MX", "en": "Check MX on Worker cron triggers" },
    "autoPause": { "zh": "连续两次确认异常时自动暂停创建", "en": "Pause after two confirmed failures in a row" },
    "recovery": { "zh": "查询失败不触发暂停。MX 恢复后自动解除暂停，手动暂停的域名需手动恢复。", "en": "A failed lookup cannot trigger a pause. Valid MX restores automatic pauses. Manual pauses stay in place." },
    "telegram": { "zh": "接收告警的 Telegram 聊天 ID", "en": "Telegram alert chat ID" },
    "optional": { "zh": "留空关闭告警", "en": "Leave blank to disable alerts" },
    "alertHint": { "zh": "仅在确认异常或恢复时通知，请先确认机器人有发送权限。", "en": "Alerts are sent on confirmed failure and recovery. The bot needs permission to send messages." },
    "noBot": { "zh": "请先在 Worker 中配置 TELEGRAM_BOT_TOKEN", "en": "Configure TELEGRAM_BOT_TOKEN on your Worker to enable alerts." },
    "limits": { "zh": "创建与收信限额", "en": "Creation and delivery limits" },
    "limitHint": { "zh": "填 0 关闭对应限额。超限来信会被永久拒收，请谨慎设置。", "en": "Use 0 to disable a limit. Mail over the limit is permanently rejected." },
    "createPerMinute": { "zh": "每 IP 每分钟创建请求", "en": "Creation requests per IP per minute" },
    "createPerDay": { "zh": "每 IP 每日创建请求（UTC）", "en": "Creation requests per IP per UTC day" },
    "receivePerMinute": { "zh": "每邮箱每分钟来信", "en": "Deliveries per inbox per minute" },
    "storageMiB": { "zh": "每邮箱容量（MiB）", "en": "Storage per inbox (MiB)" },
    "over": { "zh": "当前时段超限数 {count}", "en": "{count} over limit this window" },
    "resetLabel": { "zh": "重置指定 IP 的分钟及每日创建计数", "en": "Clear minute and daily creation counters for one IP" },
    "reset": { "zh": "重置计数", "en": "Reset counts" },
    "resetDone": { "zh": "已重置创建计数", "en": "Creation counters reset" },
    "required": { "zh": "必填", "en": "Required" },
    "invalid": { "zh": "请检查聊天 ID 和限额", "en": "Check the chat ID and limits." },
    "dirty": { "zh": "有未保存的更改，保存后生效", "en": "Save to apply your changes." },
    "discard": { "zh": "放弃更改", "en": "Discard" },
    "save": { "zh": "保存设置", "en": "Save settings" },
    "saved": { "zh": "设置已保存", "en": "Settings saved" },
  },
  "views.admin.IpBlacklistSettings": {
    "all": {"zh": "全部", "en": "All"},
    "find": {"zh": "搜索 IP 或用户 ID", "en": "Search IP or user ID"},
    "remaining": {"zh": "剩余 {time}", "en": "{time} remaining"},
    "loadFailed": {"zh": "加载失败，请点击刷新重试。", "en": "Couldn’t load blocks. Select Refresh to try again."},
    "noResults": {"zh": "没有匹配的封禁记录。", "en": "No matching blocks."},
    "dirty": {"zh": "规则尚未保存", "en": "Unsaved rule changes"},
    "undo": {"zh": "撤销修改", "en": "Revert changes"},
    "manualHelp": {"zh": "手动黑白名单与每日限额说明", "en": "About manual lists and daily limits"},
    "guard": {"zh": "自动拉黑批量申请", "en": "Block bulk mailbox requests"},
    "scope": {"zh": "网页按 IP 计数，Telegram 机器人按用户 ID 计数。仅暂停创建新邮箱，现有邮箱可正常使用。", "en": "Web requests count by IP, Telegram bot requests by user ID. Only new mailboxes are blocked. Existing mailboxes keep working."},
    "windowMinutes": {"zh": "统计时长（分钟）", "en": "Window (minutes)"},
    "maxRequests": {"zh": "允许申请次数", "en": "Request limit"},
    "blockMinutes": {"zh": "封禁时长（分钟）", "en": "Block (minutes)"},
    "rule": {"zh": "近 {window} 分钟内，第 {number} 次起封禁 {minutes} 分钟。", "en": "Request {number} within any {window} minutes triggers a {minutes}-minute block."},
    "clearWarning": {"zh": "关闭并保存会清空自动封禁记录和计数。", "en": "Saving with this off clears all automatic blocks and counters."},
    "blocks": {"zh": "当前自动封禁", "en": "Active automatic blocks"},
    "inactive": {"zh": "自动拉黑尚未启用。打开开关并保存后开始计数。", "en": "Automatic blocking is off. Enable it and save to start counting."},
    "empty": {"zh": "暂无自动封禁记录。", "en": "No active blocks."},
    "expires": {"zh": "申请 {count} 次 · {time} 解封", "en": "{count} requests · Ends {time}"},
    "unblock": {"zh": "解封", "en": "Unblock"},
    "confirm": {"zh": "确认提前解除 {label} 的自动封禁？", "en": "Remove the automatic block for {label}?"},
    "released": {"zh": "已解除自动封禁", "en": "Automatic block removed"},
    "reload": {"zh": "刷新", "en": "Refresh"},
    "previous": {"zh": "上一页", "en": "Previous"},
    "next": {"zh": "下一页", "en": "Next"},
    "invalidGuard": {"zh": "请填写统计时长、允许次数和封禁时长。", "en": "Enter the window, request limit and block duration."},
    "asn_blacklist": {
      "en": "ASN Organization Blacklist",
      "zh": "ASN 组织（运营商）黑名单"
    },
    "asn_blacklist_placeholder": {
      "en": "Enter ASN organization (e.g., Google, Amazon)",
      "zh": "输入 ASN 组织名称（例如：Google, Amazon）"
    },
    "daily_request_limit": {
      "en": "Daily Request Limit",
      "zh": "每日请求次数上限"
    },
    "daily_request_limit_placeholder": {
      "en": "Enter limit (e.g., 1000)",
      "zh": "输入限制次数（例如：1000）"
    },
    "enable_daily_limit": {
      "en": "Enable Daily Request Limit",
      "zh": "启用每日请求限流"
    },
    "enable_daily_limit_tip": {
      "en": "Limit the number of API requests per IP address per day",
      "zh": "限制每个 IP 地址每天的 API 请求次数"
    },
    "enable_ip_blacklist": {
      "en": "Enable IP Blacklist",
      "zh": "启用 IP 黑名单"
    },
    "enable_ip_whitelist": {
      "en": "Enable IP Whitelist (Strict)",
      "zh": "启用 IP 白名单（严格模式）"
    },
    "enable_tip": {
      "en": "Block IPs matching blacklist patterns from accessing rate-limited APIs",
      "zh": "阻止匹配黑名单的 IP 访问限流 API"
    },
    "enable_whitelist_tip": {
      "en": "Strict mode: ONLY IPs matching the whitelist can access rate-limited APIs. All other IPs will be denied.",
      "zh": "严格模式：仅允许匹配白名单的 IP 访问限流 API，其他所有 IP 将被拒绝"
    },
    "fingerprint_blacklist": {
      "en": "Browser Fingerprint Blacklist",
      "zh": "浏览器指纹黑名单"
    },
    "fingerprint_blacklist_placeholder": {
      "en": "Enter fingerprint ID (e.g., a1b2c3d4e5f6g7h8)",
      "zh": "输入指纹 ID（例如：a1b2c3d4e5f6g7h8）"
    },
    "ip_blacklist": {
      "en": "IP Blacklist Patterns",
      "zh": "IP 黑名单匹配模式"
    },
    "ip_blacklist_placeholder": {
      "en": "Enter pattern (e.g., 192.168.1 or ^10\\.0\\.0\\.5$)",
      "zh": "输入匹配模式（例如：192.168.1 或 ^10\\.0\\.0\\.5$）"
    },
    "ip_whitelist": {
      "en": "IP Whitelist Patterns",
      "zh": "IP 白名单匹配模式"
    },
    "ip_whitelist_placeholder": {
      "en": "Exact IP (e.g., 1.2.3.4) or anchored regex (e.g., ^192\\.168\\.1\\.\\d+$)",
      "zh": "精确 IP(如 1.2.3.4)或锚定正则(如 ^192\\.168\\.1\\.\\d+$)"
    },
    "manualInputPrompt": {
      "en": "Type pattern and press Enter to add",
      "zh": "输入匹配模式后按回车键添加"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "successTip": {
      "en": "Save Success",
      "zh": "保存成功"
    },
    "tip_asn": {
      "en": "ASN Organization: Block by ISP/provider. Case-insensitive text matching or regex.",
      "zh": "ASN 组织：根据运营商/ISP 拉黑。支持不区分大小写的文本匹配或正则表达式。"
    },
    "tip_daily_limit": {
      "en": "Daily Limit: Restrict the maximum number of requests per IP address per day (1-1000000).",
      "zh": "每日限流：限制单个 IP 地址每天最多请求次数（1-1000000）。"
    },
    "tip_fingerprint": {
      "en": "Browser Fingerprint: Block by browser fingerprint. Supports exact matching or regex patterns.",
      "zh": "浏览器指纹：根据浏览器指纹拉黑。支持完全匹配或正则表达式。"
    },
    "tip_ip": {
      "en": "IP Blacklist: Supports text matching (e.g., \"192.168.1\") or regex (e.g., \"^10\\.0\\.0\\.5$\").",
      "zh": "IP 黑名单：支持文本匹配（如 \"192.168.1\"）或正则表达式（如 \"^10\\.0\\.0\\.5$\"）。"
    },
    "tip_scope": {
      "en": "Applies to: Create Address, Send Mail, External Send Mail API, User Registration, Verify Code",
      "zh": "作用范围：创建邮箱地址、发送邮件、外部发送邮件 API、用户注册、验证码验证"
    },
    "tip_whitelist": {
      "en": "IP Whitelist: Strict allowlist — plain entries must be EXACT IP matches (no substring). Use anchored regex (^...$) for ranges. Whitelisted IPs skip blacklist checks.",
      "zh": "IP 白名单: 严格放行名单——纯文本必须是精确 IP(不支持子串匹配), 批量放行请用锚定正则 ^...$. 命中白名单的 IP 将跳过黑名单检查."
    },
    "title": {
      "en": "IP Blacklist Settings",
      "zh": "IP 黑名单设置"
    },
    "whitelist_empty_warning": {
      "en": "IP whitelist is enabled but the list is empty. This is ignored by the server to prevent lockout. Please add at least one entry before enabling.",
      "zh": "IP 白名单已启用但列表为空，服务端将忽略该开关以防止锁死。请先添加至少一条白名单条目再启用。"
    }
  },
  "views.admin.UserAddressManagement": {
    "mail_count": {
      "en": "Mail Count",
      "zh": "邮件数量"
    },
    "emailAddress": {
      "en": "Email Address",
      "zh": "邮箱地址"
    },
    "send_count": {
      "en": "Send Count",
      "zh": "发送数量"
    },
    "success": {
      "en": "success",
      "zh": "成功"
    }
  },
  "views.admin.UserManagement": {
    "actions": {
      "en": "Actions",
      "zh": "操作"
    },
    "address_count": {
      "en": "Mailbox Count",
      "zh": "邮箱数量"
    },
    "changeRole": {
      "en": "Change Role",
      "zh": "更改角色"
    },
    "createUser": {
      "en": "Create User",
      "zh": "创建用户"
    },
    "created_at": {
      "en": "Created At",
      "zh": "创建时间"
    },
    "delete": {
      "en": "Delete",
      "zh": "删除"
    },
    "deleteUser": {
      "en": "Delete User",
      "zh": "删除用户"
    },
    "deleteUserTip": {
      "en": "Are you sure you want to delete this user?",
      "zh": "确定要删除此用户吗？"
    },
    "domains": {
      "en": "Domains",
      "zh": "域名"
    },
    "email": {
      "en": "Account Email",
      "zh": "用户邮箱"
    },
    "itemCount": {
      "en": "itemCount",
      "zh": "总数"
    },
    "password": {
      "en": "Password",
      "zh": "密码"
    },
    "pleaseInput": {
      "en": "Please input complete information",
      "zh": "请输入完整信息"
    },
    "prefix": {
      "en": "Prefix",
      "zh": "前缀"
    },
    "query": {
      "en": "Query",
      "zh": "查询"
    },
    "resetPassword": {
      "en": "Reset Password",
      "zh": "重置密码"
    },
    "role": {
      "en": "Role",
      "zh": "角色"
    },
    "roleDonotExist": {
      "en": "Current Role does not exist",
      "zh": "当前角色不存在"
    },
    "success": {
      "en": "Success",
      "zh": "成功"
    },
    "userAddressManagement": {
      "en": "Mailbox Management",
      "zh": "邮箱管理"
    },
    "user_email": {
      "en": "User Email",
      "zh": "用户邮箱"
    }
  },
  "views.admin.Telegram": {
    "announceTargetRequired": {
      "en": "Select subscribers or a group",
      "zh": "请至少选择一个发送目标"
    },
    "announceSaveGroup": {
      "en": "Save the announcement group Chat ID before posting",
      "zh": "请先填写并保存通告群 Chat ID"
    },
    "announceSuccess": {
      "en": "Announcement sent",
      "zh": "通告发送成功"
    },
    "announcePartial": {
      "en": "Some deliveries or pinning failed. Check the results before retrying.",
      "zh": "通告部分成功，请核对结果后再决定是否重发"
    },
    "announceFailed": {
      "en": "Announcement delivery failed",
      "zh": "通告发送失败"
    },
    "announceEmpty": {
      "en": "No subscribers to notify",
      "zh": "暂无订阅者，未发送通告"
    },
    "announceCounts": {
      "en": "Subscribers — sent {sent}, failed {failed}, removed {removed}",
      "zh": "订阅者发送成功 {sent} 人，失败 {failed} 人，已移除 {removed} 人"
    },
    "announcePosted": {
      "en": "Posted to group",
      "zh": "群消息已发送"
    },
    "announcePinned": {
      "en": "Posted and pinned in group",
      "zh": "群消息已发送并置顶"
    },
    "announcePinFailed": {
      "en": "Pinning failed. Check the bot permissions.",
      "zh": "置顶失败，请检查机器人的置顶权限"
    },
    "announceGroupFailed": {
      "en": "Group delivery failed. Check the Chat ID and bot permissions.",
      "zh": "群消息发送失败，请检查群 ID 和机器人权限"
    },
    "announcePin": {
      "en": "Pin in group",
      "zh": "在群里置顶"
    },
    "announcePlaceholder": {
      "en": "Write the announcement here. Links are sent as plain text.",
      "zh": "在这里写通告内容，链接会以纯文本发送"
    },
    "announceText": {
      "en": "Announcement",
      "zh": "通告内容"
    },
    "announceTextRequired": {
      "en": "Announcement text is required",
      "zh": "请先填写通告内容"
    },
    "announceToGroup": {
      "en": "Post to group",
      "zh": "发到群里"
    },
    "announceToSubscribers": {
      "en": "Broadcast to subscribers",
      "zh": "群发订阅者"
    },
    "antiSpamBlockExternalTgLinks": {
      "en": "Delete External Telegram Links",
      "zh": "删除外部 Telegram 链接"
    },
    "antiSpamKeywords": {
      "en": "Ad Keywords (type and press Enter to add)",
      "zh": "广告关键词（手动输入，回车增加）"
    },
    "antiSpamNewMemberLinkHours": {
      "en": "New-Member Link Restriction (hours, 0 = off)",
      "zh": "新成员链接限制时长（小时，0 为关闭）"
    },
    "enable": {
      "en": "Enable",
      "zh": "启用"
    },
    "enableGlobalMailPush": {
      "en": "Enable Global Mail Push(Manually input telegram Chat ID)",
      "zh": "启用全局邮件推送(手动输入邮箱管理员的 telegram Chat ID, 回车增加)"
    },
    "enableGroupAntiSpam": {
      "en": "Enable Group Ad Cleanup",
      "zh": "启用群组广告清理"
    },
    "enableGroupVerify": {
      "en": "Enable Group Human Verification",
      "zh": "启用群组人机验证"
    },
    "enableJoinNewsGate": {
      "en": "Require Following the Announcement Bot to Join",
      "zh": "入群需先关注通告机器人"
    },
    "enableTelegramAllowList": {
      "en": "Enable Telegram Allow List(Manually input Chat ID)",
      "zh": "启用 Telegram 白名单(手动输入 Chat ID, 回车增加)"
    },
    "globalMailPushList": {
      "en": "Global Mail Push Chat ID List",
      "zh": "全局邮件推送 Chat ID 列表"
    },
    "globalMailPushListTip": {
      "en": "Support chat_id of private chat/group/channel. You can send a message to your bot, then visit this link to see chat_id, https://api.telegram.org/bot<Replace with your BOT TOKEN>/getUpdates",
      "zh": "支持对话/群组/频道的 Chat ID, 您可以发送一条消息给您的机器人，然后访问此链接来查看 chat_id, https://api.telegram.org/bot<这里替换成您的 BOT TOKEN>/getUpdates"
    },
    "groupAntiSpamTip": {
      "en": "When enabled, ad messages from regular members in groups where the bot is an administrator are deleted automatically: external Telegram group/channel links, messages matching ad keywords, channel forwards containing links, or links posted by new members within the restricted window. Administrator messages are never touched. Turn off the bot's Group Privacy in BotFather so the bot can see group messages.",
      "zh": "开启后，机器人为管理员的群组中，普通成员发送的广告消息会被自动删除：含外部 Telegram 群/频道链接、命中广告关键词、转发自频道且带链接，或新成员在限制时长内发送链接。管理员消息不受影响。需在 BotFather 关闭机器人的 Group Privacy，机器人才能看到群内消息。"
    },
    "groupVerifyTip": {
      "en": "When enabled, users requesting to join a group where the bot is an administrator must answer a math question in a private chat with the bot. Correct answers are approved automatically; wrong answers or timeouts decline the request. The group must enable \"Approve new members\" and the bot needs the invite-users permission.",
      "zh": "开启后，用户申请加入机器人为管理员的群组时，需先在与机器人的私聊中答对一道算术题，答对自动批准入群，答错或超时将拒绝申请。群组需开启「新成员需管理员批准」，机器人需拥有邀请用户权限。"
    },
    "joinNewsGateTip": {
      "en": "When enabled (together with group verification), join requesters must first follow the announcement bot (/start to subscribe), then answer the math question. Requires TELEGRAM_NEWS_BOT_TOKEN and an initialized announcement bot; the username is filled in automatically after init.",
      "zh": "开启后（需同时开启群组人机验证），申请入群的用户须先关注通告机器人（发送 /start 订阅），再答算术题。需要已配置 TELEGRAM_NEWS_BOT_TOKEN 并初始化通告机器人，初始化后用户名会自动填入。"
    },
    "init": {
      "en": "Init",
      "zh": "初始化"
    },
    "manualInputPrompt": {
      "en": "Type and press Enter to add",
      "zh": "输入后按回车键添加"
    },
    "miniAppUrl": {
      "en": "Telegram Mini App URL",
      "zh": "电报小程序 URL(请输入你部署的电报小程序网页地址)"
    },
    "newsBotTitle": {
      "en": "Announcement Bot",
      "zh": "通告机器人"
    },
    "newsBotUsername": {
      "en": "Announcement Bot Username",
      "zh": "通告机器人用户名"
    },
    "newsBotUsernamePlaceholder": {
      "en": "e.g. ShotMailNewsBot (filled automatically after init)",
      "zh": "例如 ShotMailNewsBot（初始化后自动填入）"
    },
    "newsGroupChatId": {
      "en": "Announcement Group Chat ID",
      "zh": "通告群组 Chat ID"
    },
    "newsGroupChatIdPlaceholder": {
      "en": "Enter the negative group Chat ID and save",
      "zh": "填写通告群的负数 Chat ID 后保存"
    },
    "newsInit": {
      "en": "Init Announcement Bot",
      "zh": "初始化通告机器人"
    },
    "newsPinAnnouncement": {
      "en": "Pin Announcements in Group",
      "zh": "通告在群里置顶"
    },
    "newsStatus": {
      "en": "Announcement Bot Status",
      "zh": "通告机器人状态"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "sendAnnouncement": {
      "en": "Send Announcement",
      "zh": "发送通告"
    },
    "status": {
      "en": "Check Status",
      "zh": "查看状态"
    },
    "successTip": {
      "en": "Success",
      "zh": "成功"
    },
    "telegramAllowList": {
      "en": "Telegram Allow List(Manually input telegram Chat ID)",
      "zh": "Telegram 白名单(手动输入 Chat ID, 回车增加)"
    },
    "verifyMaxAttempts": {
      "en": "Max Verification Attempts",
      "zh": "验证最多答错次数"
    },
    "verifyTimeoutMinutes": {
      "en": "Verification Timeout (minutes)",
      "zh": "验证超时时间（分钟）"
    },
    "verifyWelcomeMessage": {
      "en": "Welcome Message After Verification",
      "zh": "验证通过后的欢迎语"
    },
    "verifyWelcomeMessagePlaceholder": {
      "en": "Optional, appended to the success message",
      "zh": "可选，会附在验证通过的消息后面"
    },
    "webhookDomain": {
      "en": "Webhook Domain",
      "zh": "Webhook 域名"
    },
    "webhookDomainPlaceholder": {
      "en": "e.g. api.example.com (leave empty to use current host)",
      "zh": "例如 api.example.com（留空则使用当前访问域名）"
    },
    "webhookDomainTip": {
      "en": "Telegram requires a custom domain for the webhook; workers.dev domains are not supported. Fill in the custom domain bound to this Worker, save, then click Init.",
      "zh": "Telegram 要求 webhook 使用自定义域名，不支持 workers.dev 域名。请填写已绑定到本 Worker 的自定义域名，保存后点击初始化。"
    }
  },
  "views.admin.BatchExportModal": {
    "title": {
      "en": "Export login links",
      "zh": "导出登录链接"
    },
    "spreadsheet": {
      "en": "Spreadsheet-safe CSV (Excel, Google Sheets)",
      "zh": "电子表格安全 CSV（Excel、Google 表格）"
    },
    "spreadsheetTip": {
      "en": "Cells that start with =, +, -, {'@'}, tab or carriage return get a leading ' so spreadsheets keep them as text. Programs reading this file will see the ' as part of the value.",
      "zh": "以 =、+、-、{'@'}、制表符或回车开头的单元格会加上前导 '，使表格软件将其作为文本显示。程序读取此文件时，' 会成为值的一部分。"
    },
    "raw": {
      "en": "Lossless CSV (scripts and programs)",
      "zh": "无损 CSV（脚本和程序）"
    },
    "rawTip": {
      "en": "Standard CSV with the original addresses and login links unchanged. Do not open it in a spreadsheet if an address starts with =, +, - or {'@'}.",
      "zh": "标准 CSV，原样保留地址和登录链接。如果地址以 =、+、- 或 {'@'} 开头，请勿用表格软件打开。"
    },
    "download": {
      "en": "Download CSV",
      "zh": "下载 CSV"
    },
    "close": {
      "en": "Close",
      "zh": "关闭"
    }
  },
  "views.admin.BatchCreate": {
    "randomNameTip": { "en": "Mailbox names are generated randomly.", "zh": "邮箱名称将随机生成。" },
    "batchCount": {
      "en": "Batch count (1–100)",
      "zh": "批量数量（1–100）"
    },
    "createBatch": {
      "en": "Create batch",
      "zh": "批量创建"
    },
    "batchValidation": {
      "en": "Choose a domain and an integer count from 1 to 100. Custom subdomains cannot be empty.",
      "zh": "请选择域名并输入 1–100 的整数数量，自定义子域名不能为空。"
    },
    "batchNameError": {
      "en": "The configured address normalization cannot produce a valid random name.",
      "zh": "配置的地址规范化规则无法生成有效的随机名称。"
    },
    "batchProgress": {
      "en": "Completed: {completed} / {requested}",
      "zh": "已完成：{completed} / {requested}"
    },
    "batchStopped": {
      "en": "Batch stopped. Interrupted requests may have created a mailbox with an unknown outcome. Known successes can still be exported.",
      "zh": "批量创建已停止。中断的请求可能已创建邮箱，结果未知。仍可导出已确认成功的记录。"
    },
    "exportCsv": {
      "en": "Export CSV",
      "zh": "导出 CSV"
    },
    "clearResults": {
      "en": "Clear results",
      "zh": "清空结果"
    },
    "batchTotal": {
      "en": "Saved results: {count}",
      "zh": "已保存结果：{count}"
    },
    "batchSecurity": {
      "en": "Anyone holding these links can access the mailboxes. Private deployments still require site-access credentials. Results stay in memory until you leave this view or clear them.",
      "zh": "任何持有这些链接的人都可访问邮箱。私有部署仍需要站点访问凭据。结果仅保存在内存中，离开此页面或清空后即消失。"
    },
  },
  "views.admin.CreateAccount": {
    "noDomains": { "zh": "暂无可创建邮箱的域名，请稍后重试。", "en": "No domains are available for new addresses. Please try again later." },
    "expiresAt": {
      "en": "Expiration (Optional)",
      "zh": "过期时间（可选）"
    },
    "neverExpires": {
      "en": "Never expires",
      "zh": "永不过期"
    },
    "expiry1h": {
      "en": "1 hour",
      "zh": "1 小时"
    },
    "expiry24h": {
      "en": "24 hours",
      "zh": "24 小时"
    },
    "expiry3d": {
      "en": "3 days",
      "zh": "3 天"
    },
    "expiry7d": {
      "en": "1 week",
      "zh": "1 周"
    },
    "expiry30d": {
      "en": "30 days",
      "zh": "30 天"
    },
    "expiryCustom": {
      "en": "Custom date & time (YYYY-MM-DD HH:mm:ss)",
      "zh": "自定义日期时间 (YYYY-MM-DD HH:mm:ss)"
    },
    "selectExpiryDateTime": {
      "en": "YYYY-MM-DD HH:mm:ss",
      "zh": "YYYY-MM-DD HH:mm:ss"
    },
    "invalidExpiryDateTime": {
      "en": "Please select a valid future expiration date & time",
      "zh": "请选择将来的有效过期日期时间"
    },
    "creationMode": { "en": "Creation mode", "zh": "创建方式" },
    "singleMode": { "en": "Single creation", "zh": "单个创建" },
    "batchMode": { "en": "Batch creation", "zh": "批量创建" },
    "domain": { "en": "Domain", "zh": "域名" },
    "address": {
      "en": "Email Address",
      "zh": "邮箱地址"
    },
    "addressCredential": {
      "en": "Mail Address Credential",
      "zh": "邮箱地址凭证"
    },
    "addressCredentialTip": {
      "en": "Please copy the Mail Address Credential and you can use it to login to your email account.",
      "zh": "请复制邮箱地址凭证，你可以使用它登录你的邮箱。"
    },
    "addressPassword": {
      "en": "Mailbox Password",
      "zh": "邮箱密码"
    },
    "createEmailAddress": {
      "en": "Create Email Address",
      "zh": "创建邮箱"
    },
    "enableCustomSubdomain": {
      "en": "Use Custom Subdomain",
      "zh": "使用自定义子域名"
    },
    "enablePrefix": {
      "en": "If enable Prefix",
      "zh": "是否启用前缀"
    },
    "enableRandomSubdomain": {
      "en": "Use Random Subdomain",
      "zh": "启用随机子域名"
    },
    "fillInAllFields": {
      "en": "Please fill in all fields",
      "zh": "请填写完整信息"
    },
    "generateName": {
      "en": "Generate Fake Name",
      "zh": "生成随机名字"
    },
    "linkWithAddressCredential": {
      "en": "Open to auto login email link",
      "zh": "打开即可自动登录邮箱的链接"
    },
    "normalSubdomain": {
      "en": "Normal Domain",
      "zh": "普通域名"
    },
    "randomSubdomainTip": {
      "en": "When enabled, the created address will use a random subdomain. Recommended for receiving only. Requires a wildcard MX DNS record on the base domain — see the random subdomain docs.",
      "zh": "启用后，创建出来的地址会自动挂在随机子域名下，建议仅用于收件。需要在基础域名 DNS 中配置通配 MX 记录，详见随机子域名文档。"
    },
    "successTip": {
      "en": "Success Created",
      "zh": "创建成功"
    }
  },
  "views.admin.UserSettings": {
    "rewardSender": { "zh": "兑换码与验证邮件发件地址", "en": "Sender for unlock codes and verification mail" },
    "emailCheckRegex": {
      "en": "Email Check Regex (e.g. ^[^.]+{'@'}.+$ to disallow dots before {'@'})",
      "zh": "邮箱正则校验 (例如 ^[^.]+{'@'}.+$ 禁止{'@'}前面有.)"
    },
    "enable": {
      "en": "Enable",
      "zh": "启用"
    },
    "enableEmailCheckRegex": {
      "en": "Enable Email Check Regex",
      "zh": "启用邮箱正则校验"
    },
    "enableMailAllowList": {
      "en": "Enable Mail Address Allow List(Manually enterable)",
      "zh": "启用邮件地址白名单(可手动输入, 回车增加)"
    },
    "enableMailVerify": {
      "en": "Enable Mail Verify (Send address must be an address in the system with a balance and can send mail normally)",
      "zh": "启用邮件验证(发送地址必须是系统中能有余额且能正常发送邮件的地址)"
    },
    "enableUserRegister": {
      "en": "Allow User Register",
      "zh": "允许用户注册"
    },
    "mailAllowList": {
      "en": "Mail Address Allow List",
      "zh": "邮件地址白名单"
    },
    "manualInputPrompt": {
      "en": "Type and press Enter to add",
      "zh": "输入后按回车键添加"
    },
    "maxAddressCount": {
      "en": "Maximum number of email addresses that can be binded (0 = Unlimited)",
      "zh": "可绑定最大邮箱地址数量（0 为不限制）"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "successTip": {
      "en": "Save Success",
      "zh": "保存成功"
    },
    "verifyMailSender": {
      "en": "Verify Mail Sender",
      "zh": "验证邮件发送地址"
    }
  },
  "views.admin.RoleAddressConfig": {
    "maxAddressCount": {
      "en": "Max Address Count (0 = Unlimited)",
      "zh": "最大地址数量（0 为不限制）"
    },
    "noRolesAvailable": {
      "en": "No roles available in system config",
      "zh": "系统配置中没有可用的角色"
    },
    "notConfigured": {
      "en": "Not Configured (Use Global Settings)",
      "zh": "未配置（使用全局设置）"
    },
    "role": {
      "en": "Role",
      "zh": "角色"
    },
    "roleConfigDesc": {
      "en": "Configure maximum address count for each user role. Role-based limits take priority over global settings. Set 0 for unlimited.",
      "zh": "为每个用户角色配置最大地址数量。角色配置优先于全局设置。设置为 0 表示不限制。"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "successTip": {
      "en": "Success",
      "zh": "成功"
    }
  },
  "views.common.Appearance": {
    "autoLoadRemoteImages": {
      "en": "Automatically load external images in mail body",
      "zh": "自动加载邮件正文中的外部图片"
    },
    "autoRefreshInterval": {
      "en": "Auto Refresh Interval(Sec)",
      "zh": "自动刷新间隔(秒)"
    },
    "bottom": {
      "en": "bottom",
      "zh": "底部"
    },
    "globalTabplacement": {
      "en": "Global Tab Placement",
      "zh": "全局选项卡位置"
    },
    "left": {
      "en": "left",
      "zh": "左侧"
    },
    "mailboxSplitSize": {
      "en": "Left list width in two-column mailbox view",
      "zh": "邮箱双栏视图左侧列表宽度占比"
    },
    "mailListView": {
      "en": "Full-width mailbox list view",
      "zh": "邮箱全宽列表视图"
    },
    "mailListPreviewLineClamp": {
      "en": "Body Preview Lines",
      "zh": "正文预览行数"
    },
    "off": {
      "en": "Off",
      "zh": "关闭"
    },
    "preferShowTextMail": {
      "en": "Display text Mail by default",
      "zh": "默认以文本显示邮件"
    },
    "right": {
      "en": "right",
      "zh": "右侧"
    },
    "top": {
      "en": "top",
      "zh": "顶部"
    },
    "useIframeShowMail": {
      "en": "Use iframe Show HTML Mail",
      "zh": "使用iframe显示HTML邮件"
    },
    "useSideMargin": {
      "en": "Turn on the side margins on the left and right sides of the page",
      "zh": "开启页面左右两侧侧边距"
    },
    "useSimpleIndex": {
      "en": "Use Simple Index",
      "zh": "使用极简主页"
    },
    "useUTCDate": {
      "en": "Use UTC Date",
      "zh": "使用 UTC 时间"
    }
  },
  "views.admin.AccountSettings": {
    "actions": {
      "en": "Actions",
      "zh": "操作"
    },
    "add": {
      "en": "Add",
      "zh": "添加"
    },
    "address_block_list": {
      "en": "Address Block Keywords for Users(Admin can skip)",
      "zh": "邮件地址屏蔽关键词(管理员可跳过检查)"
    },
    "address_block_list_placeholder": {
      "en": "Please enter the keywords you want to block",
      "zh": "请输入您想要屏蔽的关键词"
    },
    "block_receive_unknow_address_email": {
      "en": "Block receive unknow address email",
      "zh": "禁止接收未知地址邮件"
    },
    "cancel": {
      "en": "Cancel",
      "zh": "取消"
    },
    "config": {
      "en": "Config",
      "zh": "配置"
    },
    "create_address_subdomain_match": {
      "en": "Allow Subdomain Suffix Match When Creating Address",
      "zh": "创建邮箱时允许子域名后缀匹配"
    },
    "create_address_subdomain_match_env_locked": {
      "en": "Worker env ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH is currently false. The saved admin switch can be modified, but it will not take effect until env is enabled or removed.",
      "zh": "当前 Worker 环境变量 ENABLE_CREATE_ADDRESS_SUBDOMAIN_MATCH 为 false。后台开关仍可保存，但在 env 打开或移除前不会生效。"
    },
    "create_address_subdomain_match_follow_env": {
      "en": "Follow Environment Variable",
      "zh": "跟随环境变量"
    },
    "create_address_subdomain_match_follow_env_note": {
      "en": "Choosing \"Follow Environment Variable\" clears the admin override and returns to the unset state. The effective result is still controlled by the Worker env and the precedence rules.",
      "zh": "选择“跟随环境变量”会清空后台覆盖，恢复为未设置状态；最终是否开启仍由 Worker env 和优先级规则决定。"
    },
    "create_address_subdomain_match_force_disable": {
      "en": "Force Disable",
      "zh": "强制关闭"
    },
    "create_address_subdomain_match_force_enable": {
      "en": "Force Enable",
      "zh": "强制开启"
    },
    "create_address_subdomain_match_note": {
      "en": "RANDOM_SUBDOMAIN_DOMAINS already allows random or manual subdomains for listed base domains. This switch additionally allows API callers to specify subdomains under other allowed base domains.",
      "zh": "RANDOM_SUBDOMAIN_DOMAINS 已允许在所列基础域名下随机生成或手动输入子域名；此开关额外允许 API 在其他已授权基础域名下指定子域名。"
    },
    "create_address_subdomain_match_tip": {
      "en": "Only affects /api/new_address and /admin/new_address domain validation. Example: when enabled, foo.example.com can match configured base domain example.com.",
      "zh": "仅影响 /api/new_address 和 /admin/new_address 的域名校验。例如开启后，foo.example.com 可以匹配已配置的基础域名 example.com。"
    },
    "delete_original": {
      "en": "Delete original after forwarding",
      "zh": "转发成功后删除原邮件"
    },
    "delete_rule": {
      "en": "Delete",
      "zh": "删除"
    },
    "delete_rule_confirm": {
      "en": "Are you sure you want to delete this rule?",
      "zh": "确定要删除这条规则吗？"
    },
    "delete_success": {
      "en": "Delete Success",
      "zh": "删除成功"
    },
    "domain_list": {
      "en": "Domain List (Optional)",
      "zh": "域名列表（可选）"
    },
    "email_forwarding_config": {
      "en": "Email Forwarding Configuration",
      "zh": "邮件转发配置"
    },
    "forward_address": {
      "en": "Forward Address",
      "zh": "转发地址"
    },
    "forward_address_required": {
      "en": "Forward address is required",
      "zh": "转发地址不能为空"
    },
    "forward_placeholder": {
      "en": "forward@example.com",
      "zh": "forward@example.com"
    },
    "forwarding_rule_warning": {
      "en": "Each rule will run independently. Forward address needs to be a verified address.",
      "zh": "每条规则独立运行，转发地址需要为已验证的地址。"
    },
    "fromBlockList": {
      "en": "Block Keywords for receive email",
      "zh": "接收邮件地址屏蔽关键词"
    },
    "manualInputPrompt": {
      "en": "Type and press Enter to add",
      "zh": "输入后按回车键添加"
    },
    "match_all": {
      "en": "All",
      "zh": "全部"
    },
    "match_any": {
      "en": "Any",
      "zh": "任一"
    },
    "noLimitSendAddressList": {
      "en": "No Balance Limit Send Address List",
      "zh": "无余额限制发送地址列表"
    },
    "regex_invalid": {
      "en": "Invalid regex pattern",
      "zh": "无效的正则表达式"
    },
    "regex_too_long": {
      "en": "Regex pattern too long (max 200 characters)",
      "zh": "正则表达式过长（最大200字符）"
    },
    "rule_index": {
      "en": "Rule",
      "zh": "规则"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "select_domain": {
      "en": "Select Domain",
      "zh": "选择域名"
    },
    "send_address_block_list": {
      "en": "Address Block Keywords for send email",
      "zh": "发送邮件地址屏蔽关键词"
    },
    "send_mail_daily_limit": {
      "en": "Daily Limit",
      "zh": "每日额度"
    },
    "send_mail_daily_limit_invalid": {
      "en": "Daily limit must be an integer greater than or equal to -1",
      "zh": "每日额度必须是大于等于 -1 的整数"
    },
    "send_mail_limit": {
      "en": "Send Mail Limit",
      "zh": "发信额度"
    },
    "send_mail_limit_tip": {
      "en": "This applies to all send channels. Use -1 for unlimited and 0 to block sending.",
      "zh": "对全部发信渠道生效。-1 表示无限，0 表示禁止发送。"
    },
    "send_mail_monthly_limit": {
      "en": "Monthly Limit",
      "zh": "每月额度"
    },
    "send_mail_monthly_limit_invalid": {
      "en": "Monthly limit must be an integer greater than or equal to -1",
      "zh": "每月额度必须是大于等于 -1 的整数"
    },
    "source_match_mode": {
      "en": "Match Mode",
      "zh": "匹配模式"
    },
    "source_patterns": {
      "en": "Source Address Regex (Optional)",
      "zh": "来源地址正则（可选）"
    },
    "source_patterns_placeholder": {
      "en": "e.g. gmail.com",
      "zh": "例如: gmail.com"
    },
    "recipient_patterns": {
      "en": "Recipient Address Regex (Optional)",
      "zh": "收件人地址正则（可选）"
    },
    "recipient_patterns_placeholder": {
      "en": "e.g. admin",
      "zh": "例如: admin"
    },
    "source_patterns_tip": {
      "en": "Domain, sender regex and recipient regex filters must all match. Empty filters are ignored. Regex matching is case-insensitive and uses the full envelope address, not the message headers.",
      "zh": "域名、来源正则和收件人正则需同时满足，留空则跳过该条件。正则不区分大小写，匹配完整的信封地址，而非邮件头。"
    },
    "successTip": {
      "en": "Save Success",
      "zh": "保存成功"
    },
    "tip": {
      "en": "You can manually input the following multiple select input and enter",
      "zh": "您可以手动输入以下多选输入框, 回车增加"
    },
    "verified_address_list": {
      "en": "Verified Address List(Can send email by cf internal api)",
      "zh": "已验证地址列表(可通过 cf 内部 api 发送邮件)"
    }
  },
  "views.admin.Mails": {
    "addressQueryTip": {
      "en": "Leave blank to query all addresses",
      "zh": "留空查询所有地址"
    },
    "query": {
      "en": "Query",
      "zh": "查询"
    }
  },
  "views.admin.Maintenance": {
    "expiredAddressLabel": {
      "en": "Cleanup expired addresses",
      "zh": "清理已过期的邮箱地址"
    },
    "addCustomSql": {
      "en": "Add Custom SQL",
      "zh": "添加自定义 SQL"
    },
    "addressCreateLabel": {
      "en": "Cleanup the address created before n days",
      "zh": "清理 n 天前创建的地址"
    },
    "autoCleanup": {
      "en": "Auto cleanup",
      "zh": "自动清理"
    },
    "basicCleanup": {
      "en": "Basic Cleanup",
      "zh": "基础清理"
    },
    "cleanupNow": {
      "en": "Cleanup now",
      "zh": "立即清理"
    },
    "cleanupSuccess": {
      "en": "Cleanup success",
      "zh": "清理成功"
    },
    "cronTip": {
      "en": "Enable cron cleanup, need to configure [crons] in worker, please refer to the document, setting 0 days means clear all",
      "zh": "启用定时清理, 需在 worker 配置 [crons] 参数, 请参考文档, 配置为 0 天表示全部清空"
    },
    "customSqlCleanup": {
      "en": "Custom SQL Cleanup",
      "zh": "自定义 SQL 清理"
    },
    "customSqlTip": {
      "en": "Add custom DELETE SQL statements for scheduled cleanup. Only single DELETE statement is allowed per entry.",
      "zh": "添加自定义 DELETE SQL 语句进行定时清理。每条记录仅允许单条 DELETE 语句。"
    },
    "deleteCustomSql": {
      "en": "Delete",
      "zh": "删除"
    },
    "emptyAddressLabel": {
      "en": "Cleanup the empty address before n days",
      "zh": "清理 n 天前空邮件的邮箱地址"
    },
    "inactiveAddressLabel": {
      "en": "Cleanup the inactive address before n days",
      "zh": "清理 n 天前的未活跃地址"
    },
    "mailBoxLabel": {
      "en": "Cleanup the inbox before n days",
      "zh": "清理 n 天前的收件箱"
    },
    "mailUnknowLabel": {
      "en": "Cleanup the unknow mail before n days",
      "zh": "清理 n 天前的无收件人邮件"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "saveSuccess": {
      "en": "Save success",
      "zh": "保存成功"
    },
    "sendBoxLabel": {
      "en": "Cleanup the sendbox before n days",
      "zh": "清理 n 天前的发件箱"
    },
    "sqlName": {
      "en": "Name",
      "zh": "名称"
    },
    "sqlNamePlaceholder": {
      "en": "e.g. Clean old logs",
      "zh": "例如: 清理旧日志"
    },
    "sqlPlaceholder": {
      "en": "e.g. DELETE FROM raw_mails WHERE source GLOB '*{'@'}example.com' AND created_at < datetime('now', '-3 day')",
      "zh": "例如: DELETE FROM raw_mails WHERE source GLOB '*{'@'}example.com' AND created_at < datetime('now', '-3 day')"
    },
    "sqlStatement": {
      "en": "SQL Statement (DELETE only)",
      "zh": "SQL 语句 (仅限 DELETE)"
    },
    "tip": {
      "en": "Please input the days",
      "zh": "请输入天数"
    },
    "unboundAddressLabel": {
      "en": "Cleanup the unbound address before n days",
      "zh": "清理 n 天前的未绑定用户地址"
    }
  },
  "views.common.Login": {
    "bindTab": { "zh": "登录并绑定", "en": "Link mailbox" },
    "bindNote": {"zh": "登录后，未绑定的邮箱会自动添加到当前账号。", "en": "An unlinked mailbox will be added to this account when you sign in."},
    "createNote": {"zh": "新邮箱将自动绑定到当前账号。", "en": "Your new mailbox will be linked to this account."},
    "credentialGuide": {"zh": "在哪里找到凭证？", "en": "Where is my credential?"},
    "credentialAdvice": {"zh": "创建邮箱时会显示地址凭证。持有凭证的人可以直接登录，请妥善保存，不要分享。", "en": "The credential is shown when you create a mailbox. Anyone with it can sign in, so keep it private."},
    "passwordGuide": {"zh": "该用哪个密码？", "en": "Which password should I use?"},
    "passwordAdvice": {"zh": "请输入这个临时邮箱的独立密码。可在创建邮箱时保存，或在邮箱设置中修改。", "en": "Use the password for this temporary mailbox. Save it when you create the address or change it in mailbox settings."},
    "preview": {"zh": "邮箱地址预览", "en": "Mailbox preview"},
    "loginTab": { "zh": "登录邮箱", "en": "Log in" },
    "createTab": { "zh": "创建邮箱", "en": "Create" },
    "passwordHint": { "zh": "输入邮箱密码", "en": "Enter your mailbox password" },
    "credentialHint": { "zh": "粘贴创建邮箱时保存的凭据", "en": "Paste the credential saved when you created this address" },
    "mailboxName": { "zh": "邮箱名称", "en": "Mailbox name" },
    "randomHint": { "zh": "留空自动生成", "en": "Leave blank for a random name" },
    "domain": { "zh": "收信域名", "en": "Receiving domain" },
    "noDomains": { "zh": "暂无可创建邮箱的域名，请稍后重试。", "en": "No domains are available for new addresses. Please try again later." },
    "expiresAt": {
      "en": "Expiration (Optional)",
      "zh": "过期时间（可选）"
    },
    "neverExpires": {
      "en": "Never expires",
      "zh": "永不过期"
    },
    "expiry1h": {
      "en": "1 hour",
      "zh": "1 小时"
    },
    "expiry24h": {
      "en": "24 hours",
      "zh": "24 小时"
    },
    "expiry3d": {
      "en": "3 days",
      "zh": "3 天"
    },
    "expiry7d": {
      "en": "1 week",
      "zh": "1 周"
    },
    "expiry30d": {
      "en": "30 days",
      "zh": "30 天"
    },
    "expiryCustom": {
      "en": "Custom date & time (YYYY-MM-DD HH:mm:ss)",
      "zh": "自定义日期时间 (YYYY-MM-DD HH:mm:ss)"
    },
    "selectExpiryDateTime": {
      "en": "YYYY-MM-DD HH:mm:ss",
      "zh": "YYYY-MM-DD HH:mm:ss"
    },
    "invalidExpiryDateTime": {
      "en": "Please select a valid future expiration date & time",
      "zh": "请选择将来的有效过期日期时间"
    },
    "autoGeneratedName": {
      "en": "Auto-generated name",
      "zh": "自动生成名称"
    },
    "bindUserAddressError": {
      "en": "Error when bind email address to user",
      "zh": "绑定邮箱地址到用户时错误"
    },
    "bindUserInfo": {
      "en": "Logged in user, login without binding email or create new email address will bind to current user",
      "zh": "已登录用户, 登录未绑定邮箱或创建新邮箱地址将绑定到当前用户"
    },
    "credential": {
      "en": "Email Address Credential",
      "zh": "邮箱地址凭据"
    },
    "credentialInput": {
      "en": "Please input the Mail Address Credential",
      "zh": "请输入邮箱地址凭据"
    },
    "credentialLogin": {
      "en": "Credential Login",
      "zh": "凭据登录"
    },
    "email": {
      "en": "Email Address",
      "zh": "邮箱地址"
    },
    "emailPasswordRequired": {
      "en": "Email address and mailbox password are required",
      "zh": "邮箱地址和邮箱密码不能为空"
    },
    "enableRandomSubdomain": {
      "en": "Use Random Subdomain",
      "zh": "启用随机子域名"
    },
    "enableCustomSubdomain": {
      "en": "Use Custom Subdomain",
      "zh": "使用自定义子域名"
    },
    "generateName": {
      "en": "Random name",
      "zh": "随机生成"
    },
    "getNewEmail": {
      "en": "Create Email Address",
      "zh": "创建邮箱"
    },
    "useRedeemCode": {
      "en": "Use Redemption Code",
      "zh": "使用兑换码"
    },
    "redeemEntryTip": {
      "en": "Use a redemption code to unlock advanced access.",
      "zh": "使用兑换码可解锁高级权限"
    },
    "normalSubdomain": {
      "en": "Normal Domain",
      "zh": "普通域名"
    },
    "getNewEmailTip1": {
      "en": "Please input the email you want to use. only allow: ",
      "zh": "请输入你想要使用的邮箱地址, 只允许: "
    },
    "getNewEmailTip2": {
      "en": "Levaing it blank will generate a random email address.",
      "zh": "留空将会生成一个随机的邮箱地址。"
    },
    "getNewEmailTip3": {
      "en": "You can choose a domain from the dropdown list.",
      "zh": "你可以从下拉列表中选择一个域名。"
    },
    "help": {
      "en": "Help",
      "zh": "帮助"
    },
    "login": {
      "en": "Log In to Mailbox",
      "zh": "登录邮箱"
    },
    "loginAndBind": {
      "en": "Login and Bind",
      "zh": "登录并绑定"
    },
    "ok": {
      "en": "OK",
      "zh": "确定"
    },
    "password": {
      "en": "Mailbox Password",
      "zh": "邮箱密码"
    },
    "passwordLogin": {
      "en": "Password Login",
      "zh": "密码登录"
    },
    "pleaseGetNewEmail": {
      "en": "Please login or click \"Get New Email\" button to get a new email address",
      "zh": "请\"登录\"或点击 \"注册新邮箱\" 按钮来获取一个新的邮箱地址"
    },
    "randomSubdomainTip": {
      "en": "When enabled, the created address will use a random subdomain. Recommended for receiving only. Requires a wildcard MX DNS record on the base domain — see the random subdomain docs.",
      "zh": "启用后，创建出来的地址会自动挂在随机子域名下，建议仅用于收件。需要在基础域名 DNS 中配置通配 MX 记录，详见随机子域名文档。"
    }
  },
  "views.StarReward": {
    "title": { "zh": "永久解除邮箱数量上限", "en": "Unlock unlimited addresses" },
    "active": { "zh": "邮箱数量已永久解限", "en": "Unlimited addresses activated" },
    "scope": { "zh": "仅限当前账号，仍受 IP 限速保护。", "en": "Applies permanently to this account. IP rate limits still apply." },
    "instructions": { "zh": "在 GitHub 为项目点 Star，再回到这里验证。兑换码将发送至登录邮箱。", "en": "Star the project on GitHub, then return here to verify your Star. We’ll email the code to your sign-in address." },
    "recipient": { "zh": "登录邮箱", "en": "Sign-in email" },
    "sent": { "zh": "兑换码已发送至", "en": "Code sent to" },
    "expiry": { "zh": "请在 15 分钟内将邮件中的兑换码粘贴到下方。重新发码后，旧码失效。", "en": "Paste the code below within 15 minutes. A new code replaces the previous one." },
    "signIn": { "zh": "登录后领取", "en": "Sign in to continue" },
    "verify": { "zh": "验证 Star 并发码", "en": "Verify Star & email code" },
    "resend": { "zh": "重新验证并发码", "en": "Verify & resend" },
    "wait": { "zh": "{seconds} 秒后可重发", "en": "Resend in {seconds}s" },
    "manage": { "zh": "管理我的邮箱", "en": "Manage my addresses" },
    "login": { "zh": "请先登录领取兑换码的账号。", "en": "Sign in to the account that requested this code." },
    "disabled": { "zh": "站点尚未开启 Star 验证。", "en": "Star verification is disabled on this site." },
    "sender": { "zh": "站点尚未配置发件邮箱，请联系管理员。", "en": "Ask the site administrator to configure the verification sender." },
    "email": { "zh": "登录邮箱格式无效，请联系管理员。", "en": "Your sign-in email is invalid. Contact the administrator." },
    "state": { "zh": "授权链接已失效，请在当前页面重新验证。", "en": "This authorization link is invalid or expired. Verify again here." },
    "cooldown": { "zh": "请检查登录邮箱，两次发码至少间隔 60 秒。", "en": "Check your inbox. Allow 60 seconds between requests." },
    "github": { "zh": "暂时无法完成 GitHub 验证，请稍后重试。", "en": "GitHub verification failed. Please try again later." },
    "notStarred": { "zh": "未检测到 Star。请确认已用当前 GitHub 账号为本项目点星，然后重新验证。", "en": "No Star found. Check that you starred the project with this GitHub account and try again." },
    "claimed": { "zh": "该 GitHub 账号或登录邮箱已绑定其他兑换记录。", "en": "This GitHub account or sign-in email is already linked to another claim." },
    "delivery": { "zh": "邮件发送失败，请稍后重试或联系管理员。", "en": "Delivery failed. Try again later or contact the administrator." },
    "superseded": { "zh": "兑换码已更新，请使用最新邮件中的兑换码。", "en": "Use the code from your most recent email." },
    "invalid": { "zh": "兑换码无效、已使用或已过期，请检查登录账号和最新邮件。", "en": "This code is invalid, used or expired. Check your account and latest email." },
    "failed": { "zh": "请求失败，请稍后重试。", "en": "Request failed. Please try again later." },
    "redirect": { "zh": "GitHub 回调地址与当前站点不符，请联系管理员。", "en": "The GitHub callback does not match this site. Contact the administrator." },
    "cancelled": { "zh": "已取消 GitHub 授权，未发送兑换码。", "en": "GitHub authorization cancelled. No code was sent." }
  },
  "views.Redeem": {
    "otherBenefits": { "zh": "其他可兑换权益", "en": "Other benefits" },
    "otherCodes": { "zh": "获取其他兑换码", "en": "Get other codes" },
    "activate": { "zh": "确认永久解限", "en": "Activate unlimited addresses" },
    "starDisabled": { "zh": "站点未开启邮箱解限兑换。", "en": "Address unlock codes are disabled on this site." },
    "noDomains": { "zh": "暂无可创建邮箱的域名，请稍后重试。", "en": "No domains are available for new addresses. Please try again later." },
    "address": {
      "en": "Email address",
      "zh": "邮箱地址"
    },
    "addressCredential": {
      "en": "Mailbox access credential",
      "zh": "邮箱访问凭证"
    },
    "addressPassword": {
      "en": "Address password",
      "zh": "邮箱密码"
    },
    "addressSuccess": {
      "en": "Redemption complete. Keep the mailbox credentials below secure.",
      "zh": "兑换成功，请妥善保存以下邮箱凭证。"
    },
    "autoName": {
      "en": "Generated automatically",
      "zh": "自动生成"
    },
    "back": {
      "en": "Back to mailbox",
      "zh": "返回邮箱"
    },
    "balanceDescription": {
      "en": "Redeem {amount} sending credits for a mailbox.",
      "zh": "为指定邮箱兑换 {amount} 次发信额度。"
    },
    "balanceSuccess": {
      "en": "Added {amount} sending credits to {address}.",
      "zh": "已为 {address} 增加 {amount} 次发信额度。"
    },
    "balanceTitle": {
      "en": "Sending credits",
      "zh": "发信额度"
    },
    "checkCode": {
      "en": "Look up code",
      "zh": "查询兑换码"
    },
    "codeLabel": {
      "en": "Redemption code",
      "zh": "兑换码"
    },
    "codePlaceholder": {
      "en": "Enter your code",
      "zh": "输入你的兑换码"
    },
    "categoryTitle": {
      "en": "Available benefits",
      "zh": "可兑换权益"
    },
    "confirmBalance": {
      "en": "Confirm redemption",
      "zh": "确认兑换"
    },
    "confirmRole": {
      "en": "Confirm redemption",
      "zh": "确认兑换"
    },
    "createAddress": {
      "en": "Redeem mailbox",
      "zh": "兑换邮箱地址"
    },
    "customSubdomain": {
      "en": "Custom subdomain",
      "zh": "自定义子域名"
    },
    "expired": {
      "en": "Expired",
      "zh": "已过期"
    },
    "getCode": {
      "en": "Get a redemption code",
      "zh": "获取兑换码"
    },
    "noPrefixDescription": {
      "en": "Redeem one mailbox without a prefix.",
      "zh": "可兑换 1 个无前缀邮箱地址。"
    },
    "normalDomain": {
      "en": "Normal domain",
      "zh": "普通域名"
    },
    "openAddress": {
      "en": "Open mailbox",
      "zh": "打开邮箱"
    },
    "prefixDescription": {
      "en": "Redeem one mailbox beginning with {prefix}.",
      "zh": "可兑换 1 个以 {prefix} 开头的邮箱地址。"
    },
    "prefixTitle": {
      "en": "Custom mailbox",
      "zh": "专属邮箱"
    },
    "randomName": {
      "en": "Generate name",
      "zh": "随机生成"
    },
    "randomSubdomain": {
      "en": "Random subdomain",
      "zh": "随机子域名"
    },
    "redeemAnother": {
      "en": "Redeem another code",
      "zh": "继续兑换"
    },
    "redeemed": {
      "en": "Used",
      "zh": "已使用"
    },
    "redeemNow": {
      "en": "Redeem now",
      "zh": "立即兑换"
    },
    "roleDescription": {
      "en": "Grant the {role} benefits to a specified account.",
      "zh": "为指定账号开通 {role} 角色权益。"
    },
    "roleSuccess": {
      "en": "The {role} benefits are now active for {email}.",
      "zh": "已为 {email} 开通 {role} 角色权益。"
    },
    "roleTitle": {
      "en": "Role benefits",
      "zh": "角色权益"
    },
    "targetAddress": {
      "en": "Target email address",
      "zh": "目标邮箱地址"
    },
    "unused": {
      "en": "Unused",
      "zh": "未使用"
    },
    "success": {
      "en": "Redemption complete",
      "zh": "兑换成功"
    },
    "title": {
      "en": "Redeem benefits",
      "zh": "兑换权益"
    },
    "userEmail": {
      "en": "Recipient account",
      "zh": "接收账号"
    },
    "viewResult": {
      "en": "View redemption result",
      "zh": "查看兑换结果"
    },
    "userEmailPlaceholder": {
      "en": "Enter the account email",
      "zh": "请输入账号邮箱"
    }
  },
  "views.admin.Webhook": {
    "enableAllowList": {
      "en": "Enable Allow List (Restrict webhook access to specific users)",
      "zh": "启用白名单 (限制 webhook 访问权限，只有白名单中的用户可以使用)"
    },
    "manualInputPrompt": {
      "en": "Type and press Enter to add",
      "zh": "输入后按回车键添加"
    },
    "notEnabled": {
      "en": "Webhook is not enabled",
      "zh": "Webhook 未开启"
    },
    "save": {
      "en": "Save",
      "zh": "保存"
    },
    "successTip": {
      "en": "Success",
      "zh": "成功"
    },
    "webhookAllowList": {
      "en": "Webhook Allow List(Enter the mail address that is allowed to use webhook and enter)",
      "zh": "Webhook 白名单(请输入允许使用webhook 的邮箱地址, 回车增加)"
    }
  },
  "views.common.AdminContact": {
    "adminContact": {
      "en": "If you need help, please contact the administrator ({msg})",
      "zh": "如果你需要帮助，请联系管理员 ({msg})"
    }
  }
} as const

type MessageRegistry = typeof MESSAGE_REGISTRY

export type MessageNamespace = keyof MessageRegistry
export type MessageKey<N extends MessageNamespace> = keyof MessageRegistry[N]

export const getMessageSource = <N extends MessageNamespace>(
  namespace: N,
  key: MessageKey<N>,
  locale: 'en' | 'zh',
) => {
  return MESSAGE_REGISTRY[namespace]?.[key]?.[locale]
}
