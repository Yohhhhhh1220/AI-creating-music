<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1YXg4kf1jbvdN_QVpARAiaewUXGCEWBew

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   ```bash
   npm install
   ```

2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key

3. Run the app with WebSocket server:
   ```bash
   npm run dev:all
   ```
   
   または、個別に起動する場合:
   ```bash
   # ターミナル1: Vite開発サーバー
   npm run dev
   
   # ターミナル2: WebSocketサーバー
   npm run dev:server
   ```

4. ブラウザで `http://localhost:3000` を開きます

## iPadから操作する方法

このアプリケーションは、iPadなどの別デバイスからコントローラーを操作できるようになっています。

### セットアップ手順

1. **パソコンでWebSocketサーバーを起動**
   - `npm run dev:all` を実行すると、コンソールにIPアドレスが表示されます
   - 例: `ws://192.168.1.100:3001`

2. **iPadでコントローラーを開く**
   - iPadのブラウザで以下のURLを開きます:
     - パソコンと同じネットワークに接続されている場合: `http://[パソコンのIPアドレス]:3000/controller.html`
     - 例: `http://192.168.1.100:3000/controller.html`

3. **WebSocketサーバーに接続**
   - コントローラーページで、WebSocketサーバーのURLを入力します
   - 例: `ws://192.168.1.100:3001`
   - 「接続」ボタンをクリックして接続します

4. **操作**
   - コントローラーのボタンをタップすると、パソコンのアプリケーションのノブが動き、音楽に影響を与えます

### 注意事項

- パソコンとiPadは同じWi-Fiネットワークに接続されている必要があります
- ファイアウォールでポート3000と3001が開いていることを確認してください
- 接続に失敗する場合は、パソコンのIPアドレスを確認してください（WebSocketサーバーのコンソールに表示されます）

## ウェブ上にデプロイする方法

このアプリケーションをローカルではなく、インターネット上で使用したい場合は、[DEPLOY.md](DEPLOY.md)を参照してください。

**簡単な手順:**
1. **Render**でWebSocketサーバーをデプロイ
2. **Vercel**または**Render**でフロントエンドをデプロイ
3. 環境変数に`VITE_WEBSOCKET_URL`を設定

詳しい手順は[DEPLOY.md](DEPLOY.md)をご覧ください。
