# コラボの輪（仮称）

画像・イラストや3Dモデルの作者が、AI利用（入力・学習）と人間による加工を許可する既存作品のURLを登録し、利用者が作者単位で見つけられる日本語のサービスです。
作品ファイルのアップロードや再配布、サイト自身によるAI学習は行いません。作者による自己申告を前提とし、権利の確認はサイト側では行いません。

## ローカル開発

SvelteKit、Cloudflare Workers/D1、nostr-tools を使用しています。

```sh
npm ci
npx wrangler d1 migrations apply DB --config wrangler.local.json --local --persist-to .wrangler/state
npm run dev
```

NostrログインはNIP-07対応の署名拡張機能を使い、各変更操作はNIP-98で署名します。秘密鍵は受け取りません。フォロー中の作者の発見機能を使うには、`.env.local` に `VITE_FOLLOW_RELAY` を設定してください。フォローリストはブラウザーから必要時だけ取得し、ページ内でキャッシュします。リレーにある他のデータを収集したり、フォローリストをデータベースに保存したりしません。

## 検証

```sh
npm run check
npm run build
```

ローカルの検証用DBを使い、`VITE_FOLLOW_RELAY=ws://127.0.0.1:9999 npm run dev -- --port 5174` で起動してから `node tests/local.mjs` を実行します。リレーと署名拡張はテストで模擬し、外部リレーに接続しません。ブラウザーの実行にはPlaywrightのChromiumが必要です。APIのみの検証は `API_ONLY=1 node tests/local.mjs` で実行できます。テストは一時的な鍵と架空の作品を登録するため、実データのあるDBでは実行しないでください。

## 通報と取り下げ

作者は登録の編集・取り下げが可能です。通報は `reports` テーブルに保存します。運営が確認して非表示にする場合は該当する `works.status` を `hidden` に変更します。取り下げは公開登録の非表示であり、過去の利用許可を遡及的に取り消すものではありません。

## 公開前の設定

Cloudflareの本番D1データベースの作成・ID設定、マイグレーション、運営ポリシーの確定が別途必要です。初期版では本番へのデプロイはしていません。
