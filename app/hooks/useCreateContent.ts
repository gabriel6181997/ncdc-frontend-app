import useSWRMutation from "swr/mutation";

import type { PageData } from "@/app/data/pages";
import type { CreateContentInput } from "@/app/lib/content";
import { CONTENT_LIST_PATH, createContent } from "@/app/lib/content";

/**
 * ページ作成 API（POST /content）を呼び出すフック。
 * 作成できたページは、一覧（GET /content）のキャッシュの末尾に追加する。
 */
export const useCreateContent = () => {
  return useSWRMutation<
    PageData,
    Error,
    string,
    CreateContentInput,
    PageData[]
  >(CONTENT_LIST_PATH, createContent, {
    // 再取得すると、まだ API に反映していない編集・削除が消えるため、キャッシュに足すだけにする
    populateCache: (createdPage, currentPages = []) => {
      return [...currentPages, createdPage];
    },
    revalidate: false,
    // 失敗しても例外にせず、error で画面に伝える
    throwOnError: false,
  });
};
