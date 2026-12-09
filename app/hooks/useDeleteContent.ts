import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import type { PageData } from "@/app/data/pages";
import {
  CONTENT_LIST_PATH,
  contentPath,
  deleteContent,
} from "@/app/lib/content";

/**
 * ページ削除 API（DELETE /content/:id）を呼び出すフック。
 * trigger にはページの ID を渡す。削除できたページは、一覧（GET /content）のキャッシュから取り除き、
 * そのページ（GET /content/:id）のキャッシュも消す。
 */
export const useDeleteContent = () => {
  const { mutate } = useSWRConfig();
  return useSWRMutation<string, Error, string, string, PageData[]>(
    CONTENT_LIST_PATH,
    deleteContent,
    {
      populateCache: (deletedId, currentPages = []) => {
        return currentPages.filter((page) => {
          return page.id !== deletedId;
        });
      },
      revalidate: false,
      onSuccess: (deletedId) => {
        void mutate(contentPath(deletedId), undefined, { revalidate: false });
      },
      // 失敗しても例外にせず、trigger の戻り値（undefined）で呼び出し側に伝える
      throwOnError: false,
    },
  );
};
