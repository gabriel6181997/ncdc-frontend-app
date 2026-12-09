import useSWR from "swr";

import type { PageData } from "@/app/data/pages";
import { CONTENT_LIST_PATH, fetchContentList } from "@/app/lib/content";

/**
 * コンテンツ一覧 API（GET /content）を SWR で取得するフック。
 */
export const useContentList = () => {
  return useSWR<PageData[], Error>(CONTENT_LIST_PATH, fetchContentList, {
    // 作成・更新・削除はまだ API とつないでおらず手元のキャッシュだけを書き換えるため、
    // フォーカス時などの再取得で編集内容が消えないように自動再取得を止めておく
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  });
};
