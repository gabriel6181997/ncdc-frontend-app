import useSWR from "swr";

import type { PageData } from "@/app/data/pages";
import { CONTENT_LIST_PATH, fetchContentList } from "@/app/lib/content";

/**
 * コンテンツ一覧 API（GET /content）を SWR で取得するフック。
 */
export const useContentList = () => {
  return useSWR<PageData[], Error>(CONTENT_LIST_PATH, fetchContentList);
};
