@echo off
echo ========================================
echo Gitリポジトリのセットアップを開始します
echo ========================================
echo.

REM Gitリポジトリを初期化
echo [1/6] Gitリポジトリを初期化しています...
git init
if %errorlevel% neq 0 (
    echo エラー: Gitが見つかりません。Gitをインストールしてください。
    pause
    exit /b 1
)
echo 完了！
echo.

REM すべてのファイルをステージング
echo [2/6] ファイルをステージングしています...
git add .
echo 完了！
echo.

REM 初回コミット
echo [3/6] 初回コミットを作成しています...
git commit -m "Initial commit"
echo 完了！
echo.

REM ブランチ名をmainに設定
echo [4/6] ブランチ名をmainに設定しています...
git branch -M main
echo 完了！
echo.

echo ========================================
echo 次のステップ:
echo ========================================
echo.
echo 1. GitHubで新しいリポジトリを作成してください:
echo    https://github.com/new
echo.
echo 2. リポジトリを作成したら、以下のコマンドを実行してください:
echo    git remote add origin <あなたのGitHubリポジトリURL>
echo.
echo    例:
echo    git remote add origin https://github.com/your-username/your-repo-name.git
echo.
echo 3. GitHubにプッシュ:
echo    git push -u origin main
echo.
echo ========================================
pause

