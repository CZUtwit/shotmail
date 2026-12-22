<!-- markdownlint-disable-file MD033 MD045 -->
# ShotMail - 無料で構築できる一時メールサービス

<p align="center">
  <a href="https://shotmail-study.pages.dev" target="_blank">
    <img alt="docs" src="https://img.shields.io/badge/docs-grey?logo=vitepress">
  </a>
  <a href="https://github.com/CZUtwit/shotmail/releases/latest" target="_blank">
    <img src="https://img.shields.io/github/v/release/CZUtwit/shotmail">
  </a>
  <a href="https://github.com/CZUtwit/shotmail/blob/main/LICENSE" target="_blank">
    <img alt="MIT License" src="https://img.shields.io/github/license/CZUtwit/shotmail">
  </a>
  <a href="https://github.com/CZUtwit/shotmail/graphs/contributors" target="_blank">
   <img alt="GitHub contributors" src="https://img.shields.io/github/contributors/CZUtwit/shotmail">
  </a>
  <a href="">
    <img alt="GitHub top language" src="https://img.shields.io/github/languages/top/CZUtwit/shotmail">
  </a>
  <a href="">
    <img src="https://img.shields.io/github/last-commit/CZUtwit/shotmail">
  </a>
</p>

<p align="center">
  <a href="https://hellogithub.com/repository/2ccc64bb1ba346b480625f584aa19eb1" target="_blank">
    <img src="https://abroad.hellogithub.com/v1/widgets/recommend.svg?rid=2ccc64bb1ba346b480625f584aa19eb1&claim_uid=FxNypXK7UQ9OECT" alt="Featured｜HelloGitHub" height="30"/>
  </a>
</p>

<p align="center">
  <a href="README.md">中文文档</a> |
  <a href="README_EN.md">English Document</a> |
  <a href="README_JA.md">日本語ドキュメント</a>
</p>

> 本プロジェクトは学習および個人利用のみを目的としています。違法行為には使用しないでください。使用した場合、その結果については利用者自身が責任を負うものとします。

ShotMail は Cloudflare 上で自分で運用できるオープンソースの一時メールサービスです。ドメインを選んでアドレスを発行し、普段使うアドレスを公開せずに登録フローのテストや確認コードの受信ができます。Dream Hunter の MIT ライセンスのプロジェクトをもとに、dawn が独自に開発しています。

- **ドメイン管理** — MX を確認し、新規発行の一時停止、IP ごとの作成制限、受信箱ごとの受信数と容量の制限を設定できます。
- **確認コード** — Worker 上のルールで抽出したコードを受信トレイからコピーできます。
- **有効期限** — 期限機能が有効な場合、期限を過ぎたアドレスは定期削除を待たずに受信を停止します。
- **Telegram** — メール通知、グループ参加時の認証、購読者や管理者が指定したグループへのお知らせに対応します。
- **モダンな UI** - 多言語対応のレスポンシブデザインで、簡単に操作できます
- **アドレスパスワード** - メールアドレスごとに個別のパスワードを設定し、セキュリティを強化できます
- **Agent フレンドリー** - AI agent 向けの[メール利用ガイド](vitepress-docs/docs/en/guide/feature/agent-email.md)を提供します
- **モバイル管理** - Android の管理画面とメールボックス管理に対応したコミュニティクライアント [CloudMail](https://github.com/Lur1N77777/CloudMail) を利用できます

## デプロイドキュメント - クイックスタート

[ドキュメント](https://shotmail-study.pages.dev) | [GitHub Actions デプロイガイド](https://shotmail-study.pages.dev/en/guide/actions/github-action.html)

<a href="https://shotmail-study.pages.dev/en/guide/actions/github-action.html">
  <img src="https://deploy.workers.cloudflare.com/button" alt="Deploy to Cloudflare Workers" height="32">
</a>

## 変更履歴

**開発中** · [ホーム画面](assets/home-motion.mp4)のスクロールは一時停止でき、端末の視差効果を減らす設定に従います。管理者は IP または Telegram ユーザーで[ブロックを検索](assets/creation-guard/demo.mp4)し、残り時間の確認や手動解除ができます。自動ブロックは既定でオフです。

**v1.4.0** では、入力中は現在のページを絞り込み、Enter キーで受信トレイ全体を検索できます。既読管理を有効にすると、未読メールの抽出と一括既読が可能です。スマートフォンとタブレットでは、メールボックスのカードの「その他」から認証情報の表示、移行、連携解除ができます。

メールボックスを追加するときは、フォームの横に認証情報の説明、パスワードのヒント、または新しいアドレスのプレビューが表示されます。スマートフォンではフォームが先に表示されます。矢印キーでタブを切り替えられます。アニメーションは端末の視差効果を減らす設定に従います。

<p align="center">
  <a href="assets/v1.4.0/mailboxes.png"><img src="assets/v1.4.0/mailboxes.png" width="74%" alt="PC 版のメールボックス管理"></a>
  <a href="assets/v1.4.0/mailboxes-mobile.png"><img src="assets/v1.4.0/mailboxes-mobile.png" width="23%" alt="スマートフォン版のカード"></a>
</p>

[操作デモ](assets/v1.4.0/setup-demo.mp4) · [PC で追加](assets/v1.4.0/setup.png) · [スマートフォンで追加](assets/v1.4.0/setup-mobile.png) · [受信トレイ](assets/v1.4.0/inbox.png) · [トップページ](assets/v1.4.0/features.png) · [メール API](vitepress-docs/docs/en/guide/feature/mail-api.md)

**v1.3.0** ではアカウント専用の引き換えコードを追加しました。機能が有効なサイトでは、GitHub の Star を読み取り専用で確認し、ログイン中のメールアドレスにのみコードを送信します。15 分以内に引き換えると、そのアカウントのアドレス数の上限が恒久的に解除されます。IP ごとの作成頻度、ドメイン制限、CAPTCHA、送受信のルールは引き続き適用されます。

初期設定では無効です。データベースを `v0.0.12` に移行し、[設定手順と GitHub ポリシーに関する注意点](vitepress-docs/docs/en/guide/feature/redeem-code.md)をご確認ください。[PC 画面](assets/v1.3.0/redeem.png) · [スマートフォン画面](assets/v1.3.0/redeem-mobile.png) · [変更履歴](CHANGELOG_EN.md#main)

PC では管理メニューをサイドバーにまとめ、メール一覧と本文を並べて表示します。スマートフォンでは各アドレスをカードで表示し、受信トレイや送信済みメールを直接開けます。並べ替えや一括操作も利用できます。

<p align="center">
  <a href="assets/v1.3.0/admin.png"><img src="assets/v1.3.0/admin.png" width="74%" alt="PC 版のメールボックス管理画面（中国語）"></a>
  <a href="assets/v1.3.0/admin-mobile.png"><img src="assets/v1.3.0/admin-mobile.png" width="23%" alt="スマートフォン版のアドレスカード（中国語）"></a>
</p>

[PC の閲覧画面](assets/v1.3.0/reader.png) · [スマートフォンの閲覧画面](assets/v1.3.0/reader-mobile.png) · [ドメイン監視](assets/v1.3.0/domain-health.png) · [スマートフォンのドメイン監視](assets/v1.3.0/domain-health-mobile.png)

**v1.2.0** ではログインとアドレス作成の画面を一新しました。受信トレイの表示中のページを送信者・件名・本文で絞り込めます。スマートフォンでも複数のメールを選択してダウンロードや削除ができます。[変更履歴](CHANGELOG_EN.md#main)

<p align="center">
  <a href="assets/v1.2.0/home.png"><img src="assets/v1.2.0/home.png" width="76%" alt="中国語版のホーム画面"></a>
  <a href="assets/v1.2.0/mobile.png"><img src="assets/v1.2.0/mobile.png" width="20%" alt="スマートフォンの受信トレイ"></a>
</p>

[PC の閲覧画面](assets/v1.2.0/inbox.png) · [スマートフォンの複数選択](assets/v1.2.0/select.png)

**v1.1.0** では [ドメイン監視と不正利用対策](vitepress-docs/docs/en/guide/feature/domain-health.md) を追加しました。MX を定期的に確認し、2 回連続で異常を検出すると新規発行を自動停止できます。障害と復旧を Telegram で通知します。既存のアドレスは引き続き受信できます。[変更履歴](CHANGELOG_EN.md#main)

## ライブデモ

今すぐ試す → [https://shotmail.pages.dev/](https://shotmail.pages.dev/)

開発/予備サイト → [https://cloudflare-temp-email-4up.pages.dev/](https://cloudflare-temp-email-4up.pages.dev/)

<details>
<summary>サービス稼働状況（クリックして展開／折りたたみ）</summary>

|                                            |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Backend](https://temp-mail.cyrusocean798.workers.dev/) | [![Deploy Backend](https://github.com/CZUtwit/shotmail/actions/workflows/backend_deploy.yaml/badge.svg)](https://github.com/CZUtwit/shotmail/actions/workflows/backend_deploy.yaml) |
| [Frontend](https://shotmail.pages.dev/) | Cloudflare Pages（本番サイト）；開発/予備サイト：[cloudflare-temp-email-4up.pages.dev](https://cloudflare-temp-email-4up.pages.dev/) |

</details>

<details>
<summary>Star History（クリックして展開／折りたたみ）</summary>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://star-history.dera.page/svg?repos=CZUtwit/shotmail&type=Date&theme=dark" />
  <source media="(prefers-color-scheme: light)" srcset="https://star-history.dera.page/svg?repos=CZUtwit/shotmail&type=Date" />
  <img alt="Star History Chart" src="https://star-history.dera.page/svg?repos=CZUtwit/shotmail&type=Date" />
</picture>

</details>

<details open>
<summary>目次（クリックして展開／折りたたみ）</summary>

- [Cloudflare 一時メール - 無料で構築できる一時メールサービス](#shotmail---無料で構築できる一時メールサービス)
  - [デプロイドキュメント - クイックスタート](#デプロイドキュメント---クイックスタート)
  - [変更履歴](#変更履歴)
  - [ライブデモ](#ライブデモ)
  - [主な機能](#主な機能)
    - [メール処理](#メール処理)
    - [ユーザー管理](#ユーザー管理)
    - [管理機能](#管理機能)
    - [多言語対応とインターフェース](#多言語対応とインターフェース)
    - [連携と拡張](#連携と拡張)
  - [技術アーキテクチャ](#技術アーキテクチャ)
    - [システム構成](#システム構成)
    - [技術スタック](#技術スタック)
    - [主要コンポーネント](#主要コンポーネント)
  - [コミュニティに参加](#コミュニティに参加)

</details>

## 主な機能

<details open>
<summary>主な機能の詳細（クリックして展開／折りたたみ）</summary>

### メール処理

- [x] `rust wasm` でメールを高速に解析します。ほぼすべてのメールを解析でき、Node.js の解析モジュールで失敗するメールも rust wasm なら正常に解析できます
- [x] **AI メール認識** - Cloudflare Workers AI を使用して、メール内の確認コード、認証リンク、サービスリンクなどの重要情報を自動抽出します
- [x] 指定したベースドメインに対して、ランダムな第 2 レベルサブドメインのメールボックスを任意で作成できます
- [x] `DKIM` 検証付きのメール送信に対応します
- [x] `SMTP` や `Resend` など、複数の送信方法に対応します
- [x] 添付ファイルの表示機能を備え、添付画像も表示できます
- [x] S3 での添付ファイルの保存と削除に対応します
- [x] スパム検出とブラックリスト／ホワイトリストの設定に対応します
- [x] グローバル転送先アドレスを指定できるメール転送機能を備えています

### ユーザー管理

- [x] GitHub の Star を読み取り専用で確認し、ログイン用メールアドレスに専用コードを送信。ユーザー画面に上限解除の状態を表示
- [x] `credentials` を使用して、以前利用したメールボックスへ再ログインできます
- [x] 完全なユーザー登録・ログイン機能を備えています。メールアドレスを紐付けると、そのアドレスのメール JWT 資格情報を自動取得し、複数のメールボックスを切り替えられます
- [x] `OAuth2` によるサードパーティログイン（Github、Authentik など）に対応します
- [x] `Passkey` によるパスワードレスログインに対応します
- [x] 複数ロールのドメインおよびプレフィックスを設定できるユーザーロール管理に対応します
- [x] アドレスやキーワードで絞り込めるユーザー受信箱を提供します

### 管理機能

- [x] [大量申請の自動ブロック](vitepress-docs/docs/en/guide/feature/admin.md)（既定はオフ）。IP または Telegram ユーザーごとに作成を一時停止し、上限や停止時間の設定、ページをまたいだ検索、解除までの残り時間の確認、手動解除ができます。 [PC](assets/creation-guard/desktop.png) · [スマートフォン](assets/creation-guard/mobile.png) · [操作デモ](assets/creation-guard/demo.mp4)
- [x] 完全な admin コンソールを備えています
- [x] `admin` バックエンドからプレフィックスのないメールボックスを作成できます
- [x] admin ユーザー管理画面でユーザーのアドレスを確認できます
- [x] 複数のクリーンアップ戦略を選べる定期クリーンアップ機能を備えています
- [x] カスタム名のメールボックスを取得でき、`admin` でブラックリストを設定できます
- [x] アクセスパスワードを追加し、プライベートサイトとして利用できます

### 多言語対応とインターフェース

- [x] フロントエンドとバックエンドの両方が多言語に対応しています
- [x] レスポンシブレイアウトのモダンな UI デザインを採用しています
- [x] Google Ads の連携に対応します
- [x] shadow DOM を使用してスタイルの干渉を防ぎます
- [x] URL の JWT パラメーターによる自動ログインに対応します

### 連携と拡張

- [x] 完全な `Telegram Bot`、`Telegram` プッシュ通知、Telegram Bot ミニアプリに対応します
- [x] `SMTP proxy server` を追加し、`SMTP` によるメール送信と `IMAP` によるメール閲覧に対応します
- [x] Webhook とメッセージプッシュ連携に対応します
- [x] `CF Turnstile` CAPTCHA 検証に対応します
- [x] 悪用を防ぐためのレート制限を設定できます
- [x] **Agent フレンドリー**：AI agent が API 経由でメールボックスを直接利用できます。詳しくは[ドキュメント](vitepress-docs/docs/en/guide/feature/agent-email.md)を参照してください
- [x] コミュニティのモバイル管理クライアント：[CloudMail](https://github.com/Lur1N77777/CloudMail) は本プロジェクト互換の API 向けに Expo / React Native で構築されており、Android 管理コンソール、アドレス管理、受信済み／送信済み／不明メール、確認コードのクイックコピー、OLED ブラックテーマ、ローカルグループ分けを提供します

</details>

## 技術アーキテクチャ

<details>
<summary>技術アーキテクチャの詳細（クリックして展開／折りたたみ）</summary>

### システム構成

- **データベース**：メインデータベースとして Cloudflare D1 を使用
- **フロントエンドのデプロイ**：Cloudflare Pages を使用してフロントエンドをデプロイ
- **バックエンドのデプロイ**：Cloudflare Workers を使用してバックエンドをデプロイ
- **メールルーティング**：Cloudflare Email Routing を使用

### 技術スタック

- **フロントエンド**：Vue 3 + Vite + TypeScript
- **バックエンド**：TypeScript + Cloudflare Workers
- **メール解析**：Rust WASM（mail-parser-wasm）
- **データベース**：Cloudflare D1（SQLite）
- **ストレージ**：Cloudflare KV + R2（任意で S3）
- **プロキシサービス**：Python SMTP/IMAP Proxy Server

### 主要コンポーネント

- **Worker**：中核となるバックエンドサービス
- **Frontend**：Vue 3 ユーザーインターフェース
- **Mail Parser WASM**：Rust メール解析モジュール
- **SMTP Proxy Server**：Python メールプロキシサービス
- **Pages Functions**：Cloudflare Pages ミドルウェア
- **Documentation**：VitePress ドキュメントサイト

</details>

### 重要な注意事項

- Resend でドメインレコードを追加する際、DNS プロバイダーが第 3 レベルドメイン a.b.com をホストしている場合は、Resend が生成したデフォルト名から第 2 レベルドメインのプレフィックス b を削除してください。削除しないと a.b.b.com が追加され、検証に失敗します。レコードを追加した後、次のコマンドで確認できます。
```bash
nslookup -qt="mx" a.b.com 1.1.1.1
```

## コミュニティに参加

- [Telegram コミュニティ](https://t.me/dawn_shotmail)
- [上流プロジェクト](https://github.com/CZUtwit/shotmail)
