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

# 3. 使用技術と選定理由

- **Next.js**：フォント（Noto Sans JP）・画像・最初の表示の最適化を自分で組まずに使え、今後ページごとの URL やサーバー側での描画に広げやすいため
- **TypeScript**：API のデータやコンポーネントの props に型を付け、間違いを実行前に見つけるため
- **Tailwind CSS**：スタイルを部品の中に書け、状態や画面幅による切り替えもその場で書けるため
- **Prettier**：コードの整形を自動でそろえ、書き方の違いを気にせず開発・レビューできるようにするため
- **ESLint**：コンポーネントの読み込みの向き（Atomic Design）や命名などのルールを、機械的に守れるようにするため
- **SWR**：API のデータ取得・キャッシュ・再取得を任せられ、追加・更新・削除のあとの一覧の更新も簡単に書けるため
- **Jest**：Next.js が公式の設定（`next/jest`）を用意しており、Testing Library・MSW と組み合わせて、関数から画面全体まで確かめられるため
- **Playwright**：本物のブラウザで PC とスマホの両方の表示を確かめられ、Next.js のドキュメントでも勧められているため
