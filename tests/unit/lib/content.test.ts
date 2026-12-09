import type { Content } from "@/app/lib/content";
import { CONTENT_LIST_PATH, contentPath, toPageData } from "@/app/lib/content";

/** テスト用の Content を作る。必要な項目だけ上書きする */
const buildContent = (overrides: Partial<Content> = {}): Content => {
  return {
    id: 1,
    title: "坊ちゃん",
    body: "親譲りの無鉄砲で小供の時から損ばかりしている。",
    createdAt: "2025-04-04T00:00:00.000Z",
    updatedAt: "2025-04-04T00:00:00.000Z",
    ...overrides,
  };
};

describe("toPageData（API のコンテンツ → 画面のページ）", () => {
  it("ID を文字列にし、body を content に入れる", () => {
    expect(toPageData(buildContent())).toEqual({
      id: "1",
      title: "坊ちゃん",
      content: "親譲りの無鉄砲で小供の時から損ばかりしている。",
    });
  });

  it("作成日時・更新日時は画面で使わないので含めない", () => {
    const page = toPageData(buildContent());
    expect(page).not.toHaveProperty("createdAt");
    expect(page).not.toHaveProperty("updatedAt");
  });

  it("タイトルと本文が null（API では未入力を表す）のときは空文字にする", () => {
    expect(toPageData(buildContent({ title: null, body: null }))).toEqual({
      id: "1",
      title: "",
      content: "",
    });
  });

  it("空文字はそのまま空文字にする", () => {
    const page = toPageData(buildContent({ title: "", body: "" }));
    expect(page.title).toBe("");
    expect(page.content).toBe("");
  });
});

describe("contentPath（1 件のコンテンツの API のパス）", () => {
  it("一覧のパスの後ろに ID を付ける", () => {
    expect(contentPath("3")).toBe("/content/3");
  });

  it("一覧のパス（CONTENT_LIST_PATH）から作る", () => {
    expect(contentPath("3").startsWith(`${CONTENT_LIST_PATH}/`)).toBe(true);
  });
});
