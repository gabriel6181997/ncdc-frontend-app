import type { PageData } from "@/app/data/pages";
import { deleteRequest, fetchJson, postJson, putJson } from "@/app/lib/api";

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

/** 1 件のコンテンツの API のパス（GET / PUT / DELETE /content/:id）。SWR のキーとしても使う */
export const contentPath = (id: string) => {
  return `${CONTENT_LIST_PATH}/${id}`;
};

/** コンテンツを 1 件取得し、ページの形に変換して返す */
export const fetchContent = async (path: string): Promise<PageData> => {
  const content = await fetchJson<Content>(path);
  return toPageData(content);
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

/** ページ更新 API（PUT /content/:id）に送る内容。id は送らず、パスに使う */
export type UpdateContentInput = {
  id: string;
  title?: string;
  body?: string;
};

/**
 * コンテンツを更新し、更新後のコンテンツをページの形に変換して返す。
 * useSWRMutation のミューテーション関数として使うため、引数は { arg } で受け取る。
 */
export const updateContent = async (
  // 一覧のパスが渡ってくるが、1 件のパスは ID から作るため使わない
  _listPath: string,
  { arg }: { arg: UpdateContentInput },
): Promise<PageData> => {
  const { id, ...changes } = arg;
  const content = await putJson<Content>(contentPath(id), changes);
  return toPageData(content);
};

/**
 * コンテンツを削除し、削除したページの ID を返す。
 * useSWRMutation のミューテーション関数として使うため、引数は { arg } で受け取る。
 */
export const deleteContent = async (
  // 一覧のパスが渡ってくるが、1 件のパスは ID から作るため使わない
  _listPath: string,
  { arg: id }: { arg: string },
): Promise<string> => {
  await deleteRequest(contentPath(id));
  return id;
};
