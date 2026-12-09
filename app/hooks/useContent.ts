import useSWR from "swr";

import type { PageData } from "@/app/data/pages";
import { contentPath, fetchContent } from "@/app/lib/content";

/**
 * コンテンツ取得 API（GET /content/:id）で、ページを 1 件取得するフック。
 * 取得が終わるまでは fallbackPage（一覧にある同じページ）を返すため、ページを切り替えても表示が空にならない。
 * id が無いときは取得しない。
 */
export const useContent = (id: string | undefined, fallbackPage?: PageData) => {
  return useSWR<PageData, Error>(id ? contentPath(id) : null, fetchContent, {
    fallbackData: fallbackPage,
  });
};
