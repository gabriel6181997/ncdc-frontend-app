import type { Page } from "@playwright/test";
import { expect, test as base } from "@playwright/test";

import { API_BASE_URL } from "../../playwright.config";

/** バックエンドの Content（必要な項目だけ） */
type Content = { body: string | null; id: number; title: string | null };

type ContentInput = { body: string; title: string };

/** テストで作ったページを扱う道具。作ったページはテストの終わりに必ず消す */
type TestContents = {
  /** API でページを作る（画面を開く前に用意しておくデータ） */
  create: (input: ContentInput) => Promise<Content>;
  /** API でページを 1 件取得する。無ければ null（DB に残っているかの確認に使う） */
  find: (id: number) => Promise<Content | null>;
  /** 画面の操作で作ったページを、後片付けの対象に加える */
  track: (id: number) => void;
};

/**
 * テストで作ったと分かるタイトルを作る（50 文字以内）。
 * もし後片付けに失敗して DB に残っても、どのテストのものか見分けられるようにする。
 */
export const uniqueTitle = (label: string) => {
  return `E2E ${label} ${Date.now()}`;
};

export const CONTENT_LIST_URL = `${API_BASE_URL}/content`;

export const test = base.extend<{ contents: TestContents }>({
  // 第 2 引数は Playwright がテストに値を渡す関数。
  // 名前を use にすると React のフックと間違えられて ESLint のエラーになるため provide とする
  contents: async ({ request }, provide) => {
    const createdIds = new Set<number>();

    await provide({
      create: async (input) => {
        const response = await request.post(CONTENT_LIST_URL, { data: input });
        expect(response.ok()).toBe(true);
        const content = (await response.json()) as Content;
        createdIds.add(content.id);
        return content;
      },
      find: async (id) => {
        const response = await request.get(`${CONTENT_LIST_URL}/${id}`);
        return response.ok() ? ((await response.json()) as Content) : null;
      },
      track: (id) => {
        createdIds.add(id);
      },
    });

    // テストが途中で失敗しても、作ったページは消す（すでに消えていれば 400 が返るだけ）
    for (const id of createdIds) {
      await request.delete(`${CONTENT_LIST_URL}/${id}`);
    }
  },
});

export { expect };

/**
 * サイドバーを返す。1024px 未満（mobile）ではドロワーに入っているので、先にメニューを開く。
 */
export const openSidebar = async (page: Page, isMobile: boolean) => {
  if (isMobile) {
    await page.getByRole("button", { name: "メニューを開く" }).click();
  }
  const sidebar = page.getByRole("complementary");
  await expect(sidebar).toBeVisible();
  return sidebar;
};

/** 1024px 未満（mobile）では、開いているドロワーを閉じて本文を見せる */
export const closeSidebar = async (page: Page, isMobile: boolean) => {
  if (isMobile) {
    await page.getByRole("button", { name: "メニューを閉じる" }).click();
  }
};

/** 表示中のページのタイトル（見出し）と本文 */
export const pageView = (page: Page) => {
  const main = page.getByRole("main");
  return {
    body: main.locator("article"),
    contentEditButton: main.getByRole("button", { name: "Edit" }).nth(1),
    heading: main.getByRole("heading", { level: 2 }),
    main,
    titleEditButton: main.getByRole("button", { name: "Edit" }).first(),
  };
};
