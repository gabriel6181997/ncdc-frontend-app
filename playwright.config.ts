import { defineConfig, devices } from "@playwright/test";

/** E2E テスト用にフロントを起動するポート。開発サーバー（3001）と重ならないようにする */
const PORT = 3002;
const BASE_URL = `http://localhost:${PORT}`;

/** バックエンド（recruit-frontend）の URL。テストの前に起動しておく */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000";

const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./tests/e2e",
  // バックエンドが起動しているかを最初に確かめる
  globalSetup: "./tests/e2e/global-setup.ts",
  // テスト同士が同じ DB を書き換えるため、並列には動かさない
  fullyParallel: false,
  workers: 1,
  // CI では test.only の消し忘れを失敗にし、不安定なテストは 2 回までやり直す
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: isCI ? "github" : "list",
  use: {
    baseURL: BASE_URL,
    // 失敗したテストを調べられるよう、やり直したときに操作の記録を残す
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    // 1024px 未満のレスポンシブ表示（ハンバーガーメニュー）
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  // 本番に近い形で確かめるため、ビルドしたアプリを起動してからテストする
  webServer: {
    command: `yarn build && yarn next start -p ${PORT}`,
    url: BASE_URL,
    // 手元ですでに起動していればそれを使う
    reuseExistingServer: !isCI,
    timeout: 180_000,
  },
});
