import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import type { PageData } from "@/app/data/pages";
import type { CreateContentInput } from "@/app/lib/content";
import {
  CONTENT_LIST_PATH,
  contentPath,
  createContent,
} from "@/app/lib/content";

/**
 * ページ作成 API（POST /content）を呼び出すフック。
 * 作成できたページは、一覧（GET /content）のキャッシュの末尾に追加し、
 * そのページ（GET /content/:id）のキャッシュにも入れる。
 */
export const useCreateContent = () => {
  const { mutate } = useSWRConfig();
  return useSWRMutation<
    PageData,
    Error,
    string,
    CreateContentInput,
    PageData[]
  >(CONTENT_LIST_PATH, createContent, {
    // 一覧を取り直す通信を省くため、作成したページをキャッシュに足すだけにする
    populateCache: (createdPage, currentPages = []) => {
      return [...currentPages, createdPage];
    },
    revalidate: false,
    onSuccess: (createdPage) => {
      void mutate(contentPath(createdPage.id), createdPage, {
        revalidate: false,
      });
    },
    // 失敗しても例外にせず、trigger の戻り値（undefined）で呼び出し側に伝える
    throwOnError: false,
  });
};
