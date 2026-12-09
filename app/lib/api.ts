/** バックエンド API（recruit-frontend）のベース URL。未設定ならローカルの既定ポートを使う */
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000";

/**
 * API を呼び出す。2xx 以外はエラーにして、呼び出し側（SWR）の error に渡す。
 */
const request = async (path: string, init?: RequestInit): Promise<Response> => {
  const response = await fetch(`${API_BASE_URL}${path}`, init);
  if (!response.ok) {
    throw new Error(
      `API の呼び出しに失敗しました（${response.status} ${path}）`,
    );
  }
  return response;
};

/** API を呼び出して JSON を受け取る */
const requestJson = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await request(path, init);
  return (await response.json()) as T;
};

/** GET で JSON を取得する */
export const fetchJson = async <T>(path: string): Promise<T> => {
  return await requestJson<T>(path);
};

/** JSON を送り、レスポンスの JSON を受け取る */
const sendJson = async <T>(
  method: "POST" | "PUT",
  path: string,
  body: unknown,
): Promise<T> => {
  return await requestJson<T>(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
};

/** POST で JSON を送り、レスポンスの JSON を受け取る */
export const postJson = async <T>(path: string, body: unknown): Promise<T> => {
  return await sendJson<T>("POST", path, body);
};

/** PUT で JSON を送り、レスポンスの JSON を受け取る */
export const putJson = async <T>(path: string, body: unknown): Promise<T> => {
  return await sendJson<T>("PUT", path, body);
};

/** DELETE を送る。成功時は 204（本文なし）が返るため、JSON は読まない */
export const deleteRequest = async (path: string): Promise<void> => {
  await request(path, { method: "DELETE" });
};
