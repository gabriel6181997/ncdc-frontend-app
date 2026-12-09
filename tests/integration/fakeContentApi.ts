import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

import { API_BASE_URL } from "@/app/lib/api";
import type { Content } from "@/app/lib/content";

/** テストで使う API の URL */
export const CONTENT_LIST_URL = `${API_BASE_URL}/content`;
export const CONTENT_URL = `${API_BASE_URL}/content/:id`;

type ContentSeed = Pick<Content, "body" | "title">;

/** 最初に入っているページ */
export const INITIAL_CONTENTS: ContentSeed[] = [
  { title: "坊ちゃん", body: "親譲りの無鉄砲で小供の時から損ばかりしている。" },
  {
    title: "方丈記",
    body: "行く川の流れは絶えずして、しかももとの水にあらず。",
  },
  {
    title: "羅生門",
    body: "ある日の暮方の事である。一人の下人が、羅生門の下で雨やみを待っていた。",
  },
];

/** 受け取ったリクエストの記録。どの API がどんな内容で呼ばれたかを確かめるのに使う */
type RecordedRequest = { body?: unknown; method: string; path: string };

const TIMESTAMP = "2025-04-04T00:00:00.000Z";

let contents: Content[] = [];
let nextId = 1;
let requests: RecordedRequest[] = [];

/** 偽のバックエンドを、指定したページだけが入った状態に戻す */
export const resetFakeContents = (seeds: ContentSeed[] = INITIAL_CONTENTS) => {
  contents = seeds.map((seed, i) => {
    return { id: i + 1, ...seed, createdAt: TIMESTAMP, updatedAt: TIMESTAMP };
  });
  nextId = seeds.length + 1;
  requests = [];
};

/** 偽のバックエンドに今入っているページ（DB の中身にあたる） */
export const getFakeContents = () => {
  return contents;
};

/** 受け取ったリクエストの記録 */
export const getRecordedRequests = () => {
  return requests;
};

const record = async (request: Request) => {
  const { pathname } = new URL(request.url);
  const text = request.method === "GET" ? "" : await request.clone().text();
  requests.push({
    method: request.method,
    path: pathname,
    body: text ? JSON.parse(text) : undefined,
  });
};

const findById = (id: unknown) => {
  return contents.find((content) => {
    return content.id === Number(id);
  });
};

/**
 * recruit-frontend の Content API と同じように応える偽のバックエンド。
 * - 見つからない ID には 400 を返す（本物と同じ）
 * - 削除の成功は 204（本文なし）を返す（本物と同じ）
 */
export const server = setupServer(
  http.get(CONTENT_LIST_URL, async ({ request }) => {
    await record(request);
    return HttpResponse.json(contents);
  }),
  http.get(CONTENT_URL, async ({ params, request }) => {
    await record(request);
    const content = findById(params.id);
    return content
      ? HttpResponse.json(content)
      : new HttpResponse(null, { status: 400 });
  }),
  http.post(CONTENT_LIST_URL, async ({ request }) => {
    await record(request);
    const input = (await request.json()) as Partial<ContentSeed>;
    const created: Content = {
      id: nextId,
      title: input.title ?? null,
      body: input.body ?? null,
      createdAt: TIMESTAMP,
      updatedAt: TIMESTAMP,
    };
    nextId += 1;
    contents = [...contents, created];
    return HttpResponse.json(created, { status: 201 });
  }),
  http.put(CONTENT_URL, async ({ params, request }) => {
    await record(request);
    const content = findById(params.id);
    if (!content) {
      return new HttpResponse(null, { status: 400 });
    }
    const changes = (await request.json()) as Partial<ContentSeed>;
    const updated = { ...content, ...changes };
    contents = contents.map((item) => {
      return item.id === updated.id ? updated : item;
    });
    return HttpResponse.json(updated);
  }),
  http.delete(CONTENT_URL, async ({ params, request }) => {
    await record(request);
    if (!findById(params.id)) {
      return new HttpResponse(null, { status: 400 });
    }
    contents = contents.filter((content) => {
      return content.id !== Number(params.id);
    });
    return new HttpResponse(null, { status: 204 });
  }),
);
