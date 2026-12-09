import type { Config } from "jest";
import nextJest from "next/jest.js";

// next.config.ts と .env を読み込み、Next.js と同じ SWC の変換でテストを動かす
const createJestConfig = nextJest({
  dir: "./",
});

const config: Config = {
  coverageProvider: "v8",
  // コンポーネントやフックをテストするため、ブラウザに似た環境（jsdom）で動かす
  testEnvironment: "jsdom",
  // 各テストの前に読み込む（jest-dom のマッチャーなど）
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  // tests/ の中の種類ごとのフォルダにある *.test.ts(x) だけを動かす
  // （tests/e2e は Playwright で動かすため含めない）
  testMatch: [
    "<rootDir>/tests/{unit,hooks,components,integration}/**/*.test.{ts,tsx}",
  ],
};

// next/jest が Next.js の設定を非同期で読み込めるよう、この形で export する
export default createJestConfig(config);
