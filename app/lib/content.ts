import type { PageData } from "@/app/data/pages";
import { fetchJson, postJson } from "@/app/lib/api";

/** バックエンドの Content エンティティ（GET /content のレスポンス要素） */
export type Content = {
  id: number;
  title: string | null;
  body: string | null;
  createdAt: string;
  updatedAt: string;
};

/** コンテンツ一覧 API のパス。SWR のキーとしても使う */
export const CONTENT_LIST_PATH = "/content";

/** API のコンテンツを画面で扱うページの形に変換する */
export const toPageData = (content: Content): PageData => {
  return {
    id: String(content.id),
    title: content.title ?? "",
    content: content.body ?? "",
  };
};

/** コンテンツ一覧を取得し、ページの形に変換して返す */
export const fetchContentList = async (path: string): Promise<PageData[]> => {
  const contents = await fetchJson<Content[]>(path);
  return contents.map(toPageData);
};

/** ページ作成 API（POST /content）に送る内容 */
export type CreateContentInput = {
  title?: string;
  body?: string;
};

/**
 * コンテンツを作成し、作成されたコンテンツをページの形に変換して返す。
 * useSWRMutation のミューテーション関数として使うため、引数は { arg } で受け取る。
 */
export const createContent = async (
  path: string,
  { arg }: { arg: CreateContentInput },
): Promise<PageData> => {
  const content = await postJson<Content>(path, arg);
  return toPageData(content);
};
