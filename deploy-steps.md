# デプロイ手順（実行コマンド）

## ステップ1: Gitリポジトリの初期化とGitHubへのプッシュ

### 1-1. Gitリポジトリを初期化
```bash
git init
```

### 1-2. すべてのファイルをステージング
```bash
git add .
```

### 1-3. 初回コミット
```bash
git commit -m "Initial commit"
```

### 1-4. GitHubリポジトリを作成して接続

**重要**: まず、GitHubで新しいリポジトリを作成してください：
1. [GitHub](https://github.com/new)にアクセス
2. リポジトリ名を入力（例: `takeshiba-memories-music-app`）
3. 「Create repository」をクリック
4. 表示されるURLをコピー（例: `https://github.com/your-username/takeshiba-memories-music-app.git`）

その後、以下のコマンドを実行：
```bash
git remote add origin <あなたのGitHubリポジトリURL>
```

例：
```bash
git remote add origin https://github.com/your-username/takeshiba-memories-music-app.git
```

### 1-5. ブランチ名をmainに設定（必要に応じて）
```bash
git branch -M main
```

### 1-6. GitHubにプッシュ
```bash
git push -u origin main
```

---

## ステップ2: RenderでWebSocketサーバーをデプロイ

### 2-1. Renderにアクセス
[Render Dashboard](https://dashboard.render.com)にアクセスしてログイン

### 2-2. 新しいWebサービスを作成
1. 「New +」ボタンをクリック
2. 「Web Service」を選択

### 2-3. GitHubリポジトリを接続
1. 「Connect account」をクリックしてGitHubを接続（まだの場合）
2. あなたのリポジトリを検索して選択

### 2-4. 設定を入力
- **Name**: `websocket-server`
- **Region**: 最寄りのリージョン（例: `Singapore` または `Oregon`）
- **Branch**: `main`
- **Root Directory**: （空白のまま）
- **Environment**: `Node`
- **Build Command**: （空白のまま）
- **Start Command**: `node server/websocket-server.js`

### 2-5. 環境変数を設定
「Advanced」セクションを展開して、環境変数を追加：
- **Key**: `NODE_ENV`
- **Value**: `production`

「Add Environment Variable」をクリック

### 2-6. プランを選択
- 「Free」プランを選択（無料プラン）

### 2-7. デプロイ開始
「Create Web Service」をクリック

### 2-8. デプロイ完了を待つ
約3-5分待ちます。完了したら：
- サービスのURLをメモ（例: `https://websocket-server.onrender.com`）
- **重要**: このURLをコピーしてください！

---

## ステップ3: Vercelでフロントエンドをデプロイ

### 3-1. Vercelにアクセス
[Vercel](https://vercel.com/new)にアクセスしてログイン

### 3-2. プロジェクトをインポート
1. 「Add New...」→「Project」をクリック
2. GitHubリポジトリを検索して選択
3. 「Import」をクリック

### 3-3. プロジェクト設定
- **Framework Preset**: `Vite` を選択
- **Root Directory**: `./` （デフォルトのまま）

### 3-4. 環境変数を設定
「Environment Variables」セクションで以下を追加：

1. **GEMINI_API_KEY**
   - Key: `GEMINI_API_KEY`
   - Value: （あなたのGemini APIキー）
   - 「Add」をクリック

2. **VITE_WEBSOCKET_URL**
   - Key: `VITE_WEBSOCKET_URL`
   - Value: `wss://websocket-server.onrender.com`
     （ステップ2-8でメモしたURL、`https://`を`wss://`に変更）
   - **重要**: `wss://`を使用してください！
   - 「Add」をクリック

### 3-5. デプロイ開始
「Deploy」をクリック

### 3-6. デプロイ完了を待つ
約2-3分待ちます。完了したら：
- 表示されるURLをメモ（例: `https://your-app.vercel.app`）

---

## ステップ4: iPadでコントローラーを使用

### 4-1. iPadのブラウザでコントローラーを開く
ステップ3-6でメモしたURLに`/controller.html`を追加：
```
https://your-app.vercel.app/controller.html
```

### 4-2. WebSocketサーバーに接続
1. WebSocket URL欄に以下を入力：
   ```
   wss://websocket-server.onrender.com
   ```
   （ステップ2-8でメモしたURL、`wss://`を使用）

2. 「接続」ボタンをクリック

3. 右上が「接続済み」（緑色）になったら成功！

---

## 完了！

これで世界中のどこからでも、iPadでアプリケーションを操作できます！

