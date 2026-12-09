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
