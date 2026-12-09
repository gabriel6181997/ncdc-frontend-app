import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import importAccess from "eslint-plugin-import-access/flat-config";
import simpleImportSort from "eslint-plugin-simple-import-sort";
import sortDestructureKeys from "eslint-plugin-sort-destructure-keys";
import testingLibrary from "eslint-plugin-testing-library";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,

  // 全ファイル共通のルール
  {
    plugins: {
      "simple-import-sort": simpleImportSort,
      "sort-destructure-keys": sortDestructureKeys,
    },
    rules: {
      curly: "error",
      "no-console": ["error", { allow: ["warn", "info", "error"] }],
      "no-restricted-syntax": [
        "error",
        { selector: "TSEnumDeclaration", message: "Don't declare enums" },
      ],
      "prefer-arrow-callback": "error",
      "prefer-const": "error",
      "func-style": ["error", "expression"],
      "arrow-body-style": ["error", "always"],
      "no-restricted-imports": [
        "error",
        { paths: [{ name: "react", importNames: ["default"] }] },
      ],
      // react
      "react/display-name": "error",
      "react/jsx-handler-names": [
        "error",
        {
          eventHandlerPrefix: "handle",
          eventHandlerPropPrefix: "on",
          checkLocalVariables: false,
          checkInlineFunction: true,
        },
      ],
      "react/destructuring-assignment": ["error", "always"],
      // sort
      "import/newline-after-import": "error",
      "import/no-default-export": "error",
      "simple-import-sort/imports": "error",
      "simple-import-sort/exports": "error",
      "sort-destructure-keys/sort-destructure-keys": "error",
      // jsx-a11y
      "jsx-a11y/no-autofocus": "off",
      "jsx-a11y/anchor-is-valid": [
        "error",
        {
          components: ["Link"],
          specialLink: ["hrefLeft", "hrefRight"],
          aspects: ["invalidHref", "preferButton"],
        },
      ],
    },
  },

  // TypeScript ファイル用のルール（型情報が必要なルールを含む）
  {
    files: ["**/*.{ts,tsx,mts,cts}"],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      "import-access": importAccess,
    },
    rules: {
      "import-access/jsdoc": "error",
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-require-imports": "off",
      "@typescript-eslint/explicit-module-boundary-types": "off",
      "@typescript-eslint/consistent-type-imports": [
        "warn",
        { prefer: "type-imports" },
      ],
      "@typescript-eslint/no-unused-vars": [
        "error",
        { varsIgnorePattern: "^_", argsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/naming-convention": [
        "error",
        { selector: ["typeAlias", "typeParameter"], format: ["PascalCase"] },
        { selector: ["property", "method"], format: ["camelCase"] },
        {
          selector: "variable",
          types: ["boolean"],
          format: ["PascalCase"],
          prefix: ["no", "is", "has", "should"],
          filter: { regex: "^_", match: false },
        },
      ],
    },
  },

  // Atomic Design の読み込みの向き（上の階層 → 下の階層だけ）をチェックする
  // pages（app/page.tsx）→ templates → organisms → molecules → atoms
  {
    rules: {
      "import/no-restricted-paths": [
        "error",
        {
          basePath: import.meta.dirname,
          zones: [
            {
              target: "./app/components/atoms",
              from: [
                "./app/components/molecules",
                "./app/components/organisms",
                "./app/components/templates",
              ],
              message:
                "atoms から上の階層（molecules / organisms / templates）は読み込めません。",
            },
            {
              target: "./app/components/molecules",
              from: [
                "./app/components/organisms",
                "./app/components/templates",
              ],
              message:
                "molecules から上の階層（organisms / templates）は読み込めません。",
            },
            {
              target: "./app/components/organisms",
              from: ["./app/components/templates"],
              message: "organisms から templates は読み込めません。",
            },
            {
              target: "./app/components",
              from: "./app/page.tsx",
              message:
                "コンポーネントからページ（app/page.tsx）は読み込めません。",
            },
            // 状態や業務的な処理を持たない階層から、フックと仮データを読み込ませない
            {
              target: [
                "./app/components/atoms",
                "./app/components/molecules",
                "./app/components/templates",
              ],
              from: ["./app/hooks", "./app/data"],
              message:
                "atoms / molecules / templates は状態や業務的な処理を持たないため、app/hooks・app/data は読み込めません。organisms か page.tsx で使ってください。",
            },
            // フック・データ・ユーティリティは UI に依存させない
            {
              target: ["./app/hooks", "./app/data", "./app/lib"],
              from: "./app/components",
              message:
                "app/hooks・app/data・app/lib からコンポーネントは読み込めません。",
            },
          ],
        },
      ],
    },
  },

  // default export が必要なファイル
  {
    files: [
      "app/**/{page,layout,loading,error,not-found,template,default,global-error}.tsx",
      "app/**/route.ts",
      "pages/**/*.tsx",
      "pages/api/**/*.ts",
      "next.config.{ts,mjs}",
      "jest.config.ts",
      "eslint.config.mjs",
      "playwright.config.ts",
      "tests/e2e/global-setup.ts",
    ],
    rules: { "import/no-default-export": "off" },
  },

  // Next.js 固有ファイル・型定義の命名規則
  {
    files: [
      "app/**/*.{ts,tsx}",
      "pages/**/*.tsx",
      "pages/api/**/*.ts",
      "next.config.ts",
      "src/type/**/*.d.ts",
    ],
    rules: {
      "@typescript-eslint/naming-convention": [
        "error",
        { selector: ["typeAlias", "typeParameter"], format: ["PascalCase"] },
        { selector: ["classProperty", "method"], format: ["camelCase"] },
        {
          selector: "variable",
          types: ["boolean"],
          format: ["PascalCase"],
          prefix: ["is", "has", "should"],
        },
      ],
    },
  },

  // テストファイル（Testing Library を使う Jest のテスト）
  // E2E テスト（tests/e2e）は Playwright の書き方（page.getByRole など）を使うため対象外
  {
    files: ["**/__tests__/**/*.[jt]s?(x)", "**/?(*.)+(spec|test).[jt]s?(x)"],
    ignores: ["tests/e2e/**"],
    ...testingLibrary.configs["flat/react"],
  },

  // Prettier と競合するルールを無効化（最後に置く）
  prettier,

  // 旧 .eslintignore の内容
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    "**/$path.ts",
  ]),
]);

export default eslintConfig;
