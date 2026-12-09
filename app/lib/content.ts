import type { PageData } from "@/app/data/pages";
import { fetchJson } from "@/app/lib/api";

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
