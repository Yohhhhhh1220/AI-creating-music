# デプロイ手順ガイド

このアプリケーションをウェブ上にデプロイする方法を説明します。

## 📋 デプロイ構成

このアプリケーションは2つのサービスで構成されています：

1. **フロントエンド** - ViteでビルドされたWebアプリケーション
2. **WebSocketサーバー** - リアルタイム通信を提供するサーバー

## 🚀 推奨デプロイ方法: Render + Vercel

### オプション1: Render（フロントエンド + WebSocketサーバー両方）

Renderは両方のサービスをデプロイできます。無料プランでもWebSocketをサポートしています。

#### ステップ1: GitHubにリポジトリをプッシュ

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <あなたのGitHubリポジトリURL>
git push -u origin main
```

#### ステップ2: RenderでWebSocketサーバーをデプロイ

1. [Render](https://render.com) にサインアップ/ログイン
2. 「New +」→ 「Web Service」を選択
3. GitHubリポジトリを接続
4. 以下の設定を行います：

   **Settings:**
   - **Name**: `websocket-server`（任意の名前）
   - **Region**: 最寄りのリージョンを選択
   - **Branch**: `main`
   - **Root Directory**: （空白のまま）
   - **Environment**: `Node`
   - **Build Command**: （空白のまま、または `echo "No build needed"`）
   - **Start Command**: `node server/websocket-server.js`

   **Environment Variables:**
   - `NODE_ENV` = `production`
   - `PORT` = （Renderが自動設定）

5. 「Create Web Service」をクリック

6. デプロイが完了したら、**URLをメモ**してください（例: `https://websocket-server.onrender.com`）

#### ステップ3: Renderでフロントエンドをデプロイ（オプション）

または、Vercelを使用することもできます（後述）。

1. Renderで「New +」→ 「Web Service」を選択
2. 同じリポジトリを選択
3. 以下の設定を行います：

   **Settings:**
   - **Name**: `frontend`
   - **Region**: 同じリージョンを選択
   - **Branch**: `main`
   - **Root Directory**: （空白のまま）
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run preview`

   **Environment Variables:**
   - `GEMINI_API_KEY` = （あなたのGemini APIキー）
   - `VITE_WEBSOCKET_URL` = `wss://websocket-server.onrender.com`（ステップ2でメモしたURL、`wss://`を使用）
   - `PORT` = （Renderが自動設定）

4. 「Create Web Service」をクリック

### オプション2: Vercel（フロントエンド）+ Render（WebSocketサーバー）

#### ステップ1: RenderでWebSocketサーバーをデプロイ

上記の「ステップ2」と同じ手順

#### ステップ2: Vercelでフロントエンドをデプロイ

1. [Vercel](https://vercel.com) にサインアップ/ログイン
2. 「Add New」→ 「Project」を選択
3. GitHubリポジトリを接続
4. プロジェクト設定：

   **Framework Preset**: `Vite`

   **Environment Variables:**
   - `GEMINI_API_KEY` = （あなたのGemini APIキー）
   - `VITE_WEBSOCKET_URL` = `wss://websocket-server.onrender.com`（Renderで作成したWebSocketサーバーのURL、`wss://`を使用）

5. 「Deploy」をクリック

6. デプロイが完了したら、**URLをメモ**してください（例: `https://your-app.vercel.app`）

## 🔧 環境変数の設定

### 本番環境で必要な環境変数

**フロントエンド:**
- `GEMINI_API_KEY` - Gemini APIキー（必須）
- `VITE_WEBSOCKET_URL` - WebSocketサーバーのURL（例: `wss://websocket-server.onrender.com`）

**WebSocketサーバー:**
- `NODE_ENV` = `production`
- `PORT` - （ホスティングサービスが自動設定）

## 📱 iPadコントローラーの設定

デプロイ後、iPadでコントローラーを使用するには：

1. iPadのブラウザで以下を開く:
   ```
   https://[あなたのフロントエンドURL]/controller.html
   ```
   例: `https://your-app.vercel.app/controller.html`

2. WebSocketサーバーのURLを入力:
   ```
   wss://websocket-server.onrender.com
   ```
   **重要**: `wss://` を使用してください（HTTPS接続の場合）

3. 「接続」ボタンをクリック

## 🔒 セキュリティに関する注意事項

### CORS設定

現在、WebSocketサーバーはすべてのオリジンからの接続を許可しています（`Access-Control-Allow-Origin: *`）。

本番環境でセキュリティを強化する場合、`server/websocket-server.js`のCORS設定を変更してください：

```javascript
const allowedOrigins = ['https://your-app.vercel.app', 'https://your-frontend.onrender.com'];
const origin = req.headers.origin;
if (allowedOrigins.includes(origin)) {
  res.setHeader('Access-Control-Allow-Origin', origin);
}
```

### 環境変数の保護

- `GEMINI_API_KEY`は絶対に公開リポジトリにコミットしないでください
- ホスティングサービスの環境変数設定機能を使用してください

## 🐛 トラブルシューティング

### 問題1: WebSocket接続が失敗する

**原因**: HTTPSサイトからWS接続を試みている可能性があります

**解決方法**: 
- `ws://` ではなく `wss://` を使用してください
- WebSocketサーバーがHTTPS対応していることを確認してください

### 問題2: CORSエラー

**原因**: フロントエンドとWebSocketサーバーのドメインが異なる場合

**解決方法**:
- WebSocketサーバーのCORS設定を確認
- 許可されたオリジンのリストにフロントエンドのURLを追加

### 問題3: 環境変数が反映されない

**原因**: ビルド時に環境変数が埋め込まれるため

**解決方法**:
- `VITE_` プレフィックス付きの環境変数のみがフロントエンドで使用可能です
- 環境変数を変更した後、再デプロイが必要です

### 問題4: Renderの無料プランでWebSocketが切断される

**原因**: Renderの無料プランは15分間の非アクティブ後にスリープします

**解決方法**:
- 定期的にpingを送信する機能を追加する
- 有料プランにアップグレードする
- [Railway](https://railway.app)や[Fly.io](https://fly.io)などの別のサービスを使用する

## 💰 コスト比較

| サービス | フロントエンド | WebSocketサーバー | 無料プラン |
|---------|--------------|------------------|----------|
| **Render** | ✅ | ✅ | あり（スリープあり） |
| **Vercel** | ✅ | ❌ | あり |
| **Railway** | ✅ | ✅ | あり（クレジット制） |
| **Fly.io** | ✅ | ✅ | あり |

## 📝 次のステップ

デプロイが完了したら：

1. フロントエンドURLとWebSocketサーバーURLを確認
2. iPadでコントローラーページを開いてテスト
3. カスタムドメインを設定（オプション）
4. モニタリングとログを設定（オプション）

## 🔗 参考リンク

- [Render ドキュメント](https://render.com/docs)
- [Vercel ドキュメント](https://vercel.com/docs)
- [WebSocket on Render](https://render.com/docs/websockets)

