# マインスイーパー公開手順

完成したゲームをインターネット上に公開する方法はいくつかありますが、最も簡単でおすすめな「Netlify Drop」を使う方法を紹介します。

## 1. 準備
1. デスクトップにある **「BO」フォルダ** を開きます。
2. 中に `index.html`, `style.css`, `script.js` が入っていることを確認します。

## 2. 公開サイトへアクセス
1. Webブラウザで **[Netlify Drop](https://app.netlify.com/drop)** にアクセスします。
   （※会員登録が必要な場合があります。GitHubアカウントなどがあればすぐにログインできます）

## 3. アップロード
1. ブラウザに表示された「Drag and drop your site folder here」というエリアに、**「BO」フォルダごと** ドラッグ＆ドロップします。

## 4. 完成！
1. アップロードが完了すると、自動的にURLが発行されます（例: `https://random-name-12345.netlify.app`）。
2. そのURLを友達に教えれば、みんなに遊んでもらえます！

---
### その他の方法（GitHub Pages）
もしGitHubを使っているなら、このフォルダをリポジトリとしてPushし、Settings > Pages から「Deploy from branch」を設定することでも公開可能です。
