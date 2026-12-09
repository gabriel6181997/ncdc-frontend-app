import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { delay, http, HttpResponse } from "msw";
import { SWRConfig } from "swr";

import Page from "@/app/page";

import {
  CONTENT_LIST_URL,
  CONTENT_URL,
  getFakeContents,
  getRecordedRequests,
  resetFakeContents,
  server,
} from "./fakeContentApi";

// 偽のバックエンドで受け付けていないリクエストが飛んだら、テストを失敗にする
beforeAll(() => {
  server.listen({ onUnhandledFrame: "error" });
});
beforeEach(() => {
  resetFakeContents();
});
afterEach(() => {
  server.resetHandlers();
});
afterAll(() => {
  server.close();
});

/** 失敗を返す API に差し替える */
const failWith500 = (
  method: "delete" | "get" | "post" | "put",
  url: string,
) => {
  server.use(
    http[method](url, () => {
      return new HttpResponse(null, { status: 500 });
    }),
  );
};

/**
 * 画面を表示する。SWR のキャッシュはテストごとに空にし、前のテストの取得結果を持ち越さないようにする。
 */
const renderPage = () => {
  const user = userEvent.setup();
  render(
    <SWRConfig
      value={{
        provider: () => {
          return new Map();
        },
        dedupingInterval: 0,
      }}
    >
      <Page />
    </SWRConfig>,
  );
  const sidebar = screen.getByRole("complementary");
  const main = screen.getByRole("main");
  return { main, sidebar, user };
};

/** 画面を表示し、一覧が届くまで待つ */
const renderLoadedPage = async () => {
  const view = renderPage();
  await within(view.sidebar).findByRole("button", { name: "坊ちゃん" });
  return view;
};

/** 表示中のページの見出しを返す */
const pageHeading = (main: HTMLElement) => {
  return within(main).getByRole("heading", { level: 2 });
};

describe("トップページ（API と組み合わせた動き）", () => {
  describe("一覧と表示", () => {
    it("読み込み中はスピナーを出し、サイドバーの Edit を押せない", async () => {
      server.use(
        http.get(CONTENT_LIST_URL, async () => {
          await delay("infinite");
        }),
      );
      const { main, sidebar } = renderPage();
      expect(await within(main).findByRole("status")).toHaveTextContent(
        "読み込み中",
      );
      expect(
        within(sidebar).getByRole("button", { name: "Edit" }),
      ).toBeDisabled();
    });

    it("全ページをサイドバーに並べ、先頭のページを表示する", async () => {
      const { main, sidebar } = await renderLoadedPage();
      expect(
        within(sidebar)
          .getAllByRole("listitem")
          .map((item) => {
            return item.textContent;
          }),
      ).toEqual(["坊ちゃん", "方丈記", "羅生門"]);
      expect(pageHeading(main)).toHaveTextContent("坊ちゃん");
      expect(
        within(main).getByText(
          "親譲りの無鉄砲で小供の時から損ばかりしている。",
        ),
      ).toBeInTheDocument();
      expect(
        within(sidebar).getByRole("button", { name: "Edit" }),
      ).toBeEnabled();
    });

    it("表示するページは、コンテンツ取得 API（GET /content/:id）で取得する", async () => {
      await renderLoadedPage();
      await waitFor(() => {
        expect(getRecordedRequests()).toContainEqual(
          expect.objectContaining({ method: "GET", path: "/content/1" }),
        );
      });
    });

    it("サイドバーでページを選ぶと、そのページを取得して表示する", async () => {
      const { main, sidebar, user } = await renderLoadedPage();
      await user.click(within(sidebar).getByRole("button", { name: "方丈記" }));
      expect(pageHeading(main)).toHaveTextContent("方丈記");
      expect(
        within(main).getByText(
          "行く川の流れは絶えずして、しかももとの水にあらず。",
        ),
      ).toBeInTheDocument();
      expect(
        within(sidebar).getByRole("button", { name: "方丈記" }),
      ).toHaveAttribute("aria-current", "page");
      await waitFor(() => {
        expect(getRecordedRequests()).toContainEqual(
          expect.objectContaining({ method: "GET", path: "/content/2" }),
        );
      });
    });

    it("一覧の取得に失敗すると、エラーを出してサイドバーの Edit を押せなくする", async () => {
      failWith500("get", CONTENT_LIST_URL);
      const { main, sidebar } = renderPage();
      expect(await within(main).findByRole("alert")).toHaveTextContent(
        "ページの取得に失敗しました。",
      );
      expect(
        within(sidebar).getByRole("button", { name: "Edit" }),
      ).toBeDisabled();
    });

    it("ページが 1 件もないときは、追加を促す文言を出す", async () => {
      resetFakeContents([]);
      const { main } = renderPage();
      expect(
        await within(main).findByText(/ページがありません/),
      ).toBeInTheDocument();
    });
  });

  describe("追加（POST /content）", () => {
    it("New page を押すと「新しいページ」を作成し、一覧の最後に加えて表示する", async () => {
      const { main, sidebar, user } = await renderLoadedPage();
      await user.click(within(sidebar).getByRole("button", { name: "Edit" }));
      await user.click(
        within(sidebar).getByRole("button", { name: "New page" }),
      );

      expect(
        await within(sidebar).findByRole("button", { name: "新しいページ" }),
      ).toHaveAttribute("aria-current", "page");
      expect(within(sidebar).getAllByRole("listitem")).toHaveLength(4);
      expect(pageHeading(main)).toHaveTextContent("新しいページ");
      expect(getRecordedRequests()).toContainEqual({
        method: "POST",
        path: "/content",
        body: { title: "新しいページ", body: "" },
      });
      expect(getFakeContents()).toHaveLength(4);
    });

    it("作成に失敗すると、一覧を変えずにエラーを出す", async () => {
      failWith500("post", CONTENT_LIST_URL);
      const { sidebar, user } = await renderLoadedPage();
      await user.click(within(sidebar).getByRole("button", { name: "Edit" }));
      await user.click(
        within(sidebar).getByRole("button", { name: "New page" }),
      );
      expect(await within(sidebar).findByRole("alert")).toHaveTextContent(
        "ページの追加に失敗しました。",
      );
      expect(within(sidebar).getAllByRole("listitem")).toHaveLength(3);
    });
  });

  describe("タイトル・本文の更新（PUT /content/:id）", () => {
    it("タイトルを保存すると、見出しとサイドバーの両方が新しいタイトルになる", async () => {
      const { main, sidebar, user } = await renderLoadedPage();
      await user.click(
        within(main).getAllByRole("button", { name: "Edit" })[0],
      );
      const input = within(main).getByRole("textbox", { name: "タイトル" });
      await user.clear(input);
      await user.type(input, "吾輩は猫である{Enter}");

      expect(
        await within(sidebar).findByRole("button", { name: "吾輩は猫である" }),
      ).toBeInTheDocument();
      expect(pageHeading(main)).toHaveTextContent("吾輩は猫である");
      expect(getRecordedRequests()).toContainEqual({
        method: "PUT",
        path: "/content/1",
        body: { title: "吾輩は猫である" },
      });
      expect(getFakeContents()[0].title).toBe("吾輩は猫である");
    });

    it("本文を保存すると、新しい本文を表示する", async () => {
      const { main, user } = await renderLoadedPage();
      await user.click(
        within(main).getAllByRole("button", { name: "Edit" })[1],
      );
      const textarea = within(main).getByRole("textbox", { name: "本文" });
      await user.clear(textarea);
      await user.type(textarea, "吾輩は猫である。名前はまだ無い。");
      await user.click(within(main).getByRole("button", { name: "Save" }));

      expect(
        await within(main).findByText("吾輩は猫である。名前はまだ無い。"),
      ).toBeInTheDocument();
      expect(getRecordedRequests()).toContainEqual({
        method: "PUT",
        path: "/content/1",
        body: { body: "吾輩は猫である。名前はまだ無い。" },
      });
    });

    it("保存に失敗すると、入力内容を残したまま編集を続け、エラーを出す", async () => {
      failWith500("put", CONTENT_URL);
      const { main, sidebar, user } = await renderLoadedPage();
      await user.click(
        within(main).getAllByRole("button", { name: "Edit" })[0],
      );
      const input = within(main).getByRole("textbox", { name: "タイトル" });
      await user.clear(input);
      await user.type(input, "吾輩は猫である{Enter}");

      expect(await within(main).findByRole("alert")).toHaveTextContent(
        "保存に失敗しました。もう一度お試しください。",
      );
      expect(input).toHaveValue("吾輩は猫である");
      expect(
        within(sidebar).getByRole("button", { name: "坊ちゃん" }),
      ).toBeInTheDocument();
    });
  });

  describe("削除（DELETE /content/:id）", () => {
    /** Edit を押して、指定したページのゴミ箱を押す */
    const clickTrash = async (
      sidebar: HTMLElement,
      user: ReturnType<typeof userEvent.setup>,
      title: string,
    ) => {
      await user.click(within(sidebar).getByRole("button", { name: "Edit" }));
      await user.click(
        within(sidebar).getByRole("button", { name: `「${title}」を削除` }),
      );
    };

    it("確認ダイアログで Delete を押すと削除し、表示中のページだったときは先頭のページに切り替える", async () => {
      const { main, sidebar, user } = await renderLoadedPage();
      await clickTrash(sidebar, user, "坊ちゃん");
      await user.click(screen.getByRole("button", { name: "Delete" }));

      await waitFor(() => {
        expect(
          within(sidebar).queryByRole("button", { name: "坊ちゃん" }),
        ).not.toBeInTheDocument();
      });
      expect(within(sidebar).getAllByRole("listitem")).toHaveLength(2);
      expect(pageHeading(main)).toHaveTextContent("方丈記");
      expect(getRecordedRequests()).toContainEqual(
        expect.objectContaining({ method: "DELETE", path: "/content/1" }),
      );
      expect(getFakeContents()).toHaveLength(2);
    });

    it("確認ダイアログで Cancel を押すと、削除の API を呼ばない", async () => {
      const { sidebar, user } = await renderLoadedPage();
      await clickTrash(sidebar, user, "方丈記");
      await user.click(screen.getByRole("button", { name: "Cancel" }));

      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(within(sidebar).getAllByRole("listitem")).toHaveLength(3);
      expect(
        getRecordedRequests().some((request) => {
          return request.method === "DELETE";
        }),
      ).toBe(false);
    });

    it("削除に失敗すると、ページを一覧に残してエラーを出す", async () => {
      failWith500("delete", CONTENT_URL);
      const { sidebar, user } = await renderLoadedPage();
      await clickTrash(sidebar, user, "方丈記");
      await user.click(screen.getByRole("button", { name: "Delete" }));

      expect(await within(sidebar).findByRole("alert")).toHaveTextContent(
        "ページの削除に失敗しました。",
      );
      expect(
        within(sidebar).getByRole("button", { name: "方丈記" }),
      ).toBeInTheDocument();
      expect(getFakeContents()).toHaveLength(3);
    });
  });
});
