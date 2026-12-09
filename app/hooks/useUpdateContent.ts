import useSWRMutation from "swr/mutation";

import type { PageData } from "@/app/data/pages";
import type { UpdateContentInput } from "@/app/lib/content";
import { CONTENT_LIST_PATH, updateContent } from "@/app/lib/content";

/**
 * ページ更新 API（PUT /content/:id）を呼び出すフック。
 * 更新できたページは、一覧（GET /content）のキャッシュの同じ ID のページと入れ替える。
 * 失敗したときは trigger が例外を投げるので、呼び出し側で受け取ること。
 */
export const useUpdateContent = () => {
  return useSWRMutation<
    PageData,
    Error,
    string,
    UpdateContentInput,
    PageData[]
  >(CONTENT_LIST_PATH, updateContent, {
    // 再取得すると、まだ API に反映していない削除が消えるため、キャッシュを入れ替えるだけにする
    populateCache: (updatedPage, currentPages = []) => {
      return currentPages.map((page) => {
        return page.id === updatedPage.id ? updatedPage : page;
      });
    },
    revalidate: false,
  });
};
