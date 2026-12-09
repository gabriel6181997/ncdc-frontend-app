# 1. 立ち上げ方

## バックエンド

```bash
git clone https://github.com/ncdcdev/recruit-frontend.git
cd recruit-frontend
npm install
npm run migration:run
npm run build
npm run start
```

## フロントエンド

バックエンドを起動してから、別のターミナルで実行します。

```bash
git clone https://github.com/gabriel6181997/ncdc-frontend-app.git
cd ncdc-frontend-app
yarn install
yarn dev
```

http://localhost:3001 を開きます。

# 2. 追加仕様

- **削除の確認ダイアログ**：ゴミ箱ボタンを押すと確認を出し、誤って削除しないようにした
- **読み込み中・失敗時の表示**：読み込み中はスピナーを出し、取得・追加・保存・削除に失敗したときはエラーを出す
- **二重操作の防止**：読み込み中や保存中は、Edit・Save・New page・ゴミ箱ボタンを押せないようにした
- **入力中の文字数チェック**：入力しながらエラーを出し、今の文字数も表示する
- **キーボード操作**：タイトルは Enter、本文は Cmd / Ctrl + Enter で保存し、Esc で取り消す（日本語の変換中は無視する）
- **スクロール位置の保持**：本文の表示と編集を切り替えても、同じ位置が見えたままにした
- **レスポンシブ対応**：1024px 未満では、サイドバーをハンバーガーメニューにした
