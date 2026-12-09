/** バックエンド API（recruit-frontend）のベース URL。未設定ならローカルの既定ポートを使う */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000";

/**
 * API から JSON を取得する。2xx 以外はエラーにして、呼び出し側（SWR）の error に渡す。
 */
export const fetchJson = async <T>(path: string): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${path}`);
  if (!response.ok) {
    throw new Error(`API の取得に失敗しました（${response.status} ${path}）`);
  }
  return (await response.json()) as T;
};
