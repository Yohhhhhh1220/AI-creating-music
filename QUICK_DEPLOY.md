# 🚀 クイックデプロイガイド

このガイドでは、最短でアプリケーションをデプロイする方法を説明します。

## 📝 前提条件

- GitHubアカウント
- [Render](https://render.com) アカウント（無料で作成可能）
- [Vercel](https://vercel.com) アカウント（無料で作成可能、オプション）
- Gemini APIキー

## ⚡ 5分でデプロイ

### ステップ1: GitHubにプッシュ

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <あなたのGitHubリポジトリURL>
git push -u origin main
```

### ステップ2: RenderでWebSocketサーバーをデプロイ（約3分）

1. [Render](https://dashboard.render.com)にアクセス
2. 「New +」→「Web Service」
3. GitHubリポジトリを接続
4. 設定を入力:
   - **Name**: `websocket-server`
   - **Start Command**: `node server/websocket-server.js`
   - **Environment**: `Node`
5. 「Create Web Service」をクリック
6. **デプロイ完了まで待つ**（約3分）
7. 表示されるURLをメモ（例: `https://websocket-server.onrender.com`）

### ステップ3: Vercelでフロントエンドをデプロイ（約2分）

1. [Vercel](https://vercel.com/new)にアクセス
2. GitHubリポジトリをインポート
3. 環境変数を設定:
   - `GEMINI_API_KEY` = （あなたのGemini APIキー）
   - `VITE_WEBSOCKET_URL` = `wss://websocket-server.onrender.com`
     （ステップ2でメモしたURL、`ws://`を`wss://`に変更）
4. 「Deploy」をクリック
5. **デプロイ完了まで待つ**（約2分）
6. 表示されるURLをメモ（例: `https://your-app.vercel.app`）

### ステップ4: iPadでコントローラーを開く

1. iPadのブラウザで以下を開く:
   ```
   https://your-app.vercel.app/controller.html
   ```
   （ステップ3でメモしたURL）

2. WebSocket URLを入力:
   ```
   wss://websocket-server.onrender.com
   ```
   （ステップ2でメモしたURL、`wss://`を使用）

3. 「接続」ボタンをクリック
4. 右上が「接続済み」（緑色）になれば完了！

## ✅ 完了！

これで世界中のどこからでも、iPadでアプリケーションを操作できます！

## 💡 ヒント

- **URLパラメータを使う**: コントローラーページのURLに`?ws=wss://websocket-server.onrender.com`を追加すると、自動的にWebSocket URLが設定されます
- **カスタムドメイン**: VercelとRenderの両方でカスタムドメインを設定できます

## 🐛 問題が発生した場合

詳しいトラブルシューティングは[DEPLOY.md](DEPLOY.md)を参照してください。

