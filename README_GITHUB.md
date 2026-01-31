# GitHub Pages 公開手順

GitHubを使ってマインスイーパーを公開する手順です。

## 1. 準備 (Gitの初期設定)
まだこのフォルダでGitを使っていない場合は、以下の手順で設定します。
（※コマンドラインやVSCodeのターミナルで行います）

```bash
git init
git add .
git commit -m "Initial commit: Minesweeper game"
```

## 2. GitHub等でリポジトリ作成
1. [GitHub](https://github.com/new) にアクセスし、新しいリポジトリを作成します。
   - Repository name: `minesweeper-game` (例)
   - Public (公開) を選択
   - "Create repository" をクリック

## 3. アップロード (Push)
作成したリポジトリの画面に表示されるコマンドをコピーして実行します。
(例)
```bash
git remote add origin https://github.com/あなたのユーザー名/minesweeper-game.git
git branch -M main
git push -u origin main
```

## 4. 公開設定 (Pages)
1. GitHubのリポジトリページで **Settings** > **Pages** を開きます。
2. **Source** の下の Branch を `main` に設定し、Folder を `/(root)` にして **Save** します。
3. 数分待つと、ページ上部に公開URL（`https://ユーザー名.github.io/リポジトリ名/`）が表示されます。

これで公開完了です！
