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
  // E2E テスト（Playwright）は Jest では動かさない
  testPathIgnorePatterns: ["<rootDir>/node_modules/", "<rootDir>/e2e/"],
};

// next/jest が Next.js の設定を非同期で読み込めるよう、この形で export する
export default createJestConfig(config);
