import { useState } from "react";

import type { PageData } from "@/app/data/pages";
import { NEW_PAGE_TITLE } from "@/app/data/pages";
import { useContentList } from "@/app/hooks/useContentList";
import { useCreateContent } from "@/app/hooks/useCreateContent";

/**
 * ページ一覧と選択中のページを管理するフック。
 * 一覧はコンテンツ一覧 API から取得し、追加はページ作成 API で行う。
 * 削除・更新は今のところ SWR のキャッシュだけを書き換える（API への反映は未実装）。
 */
export const usePages = () => {
  const { data: pages = [], error, isLoading, mutate } = useContentList();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const {
    error: createError,
    isMutating: isCreating,
    trigger: createPage,
  } = useCreateContent();

  // 未選択、または選択中のページが無くなったときは先頭のページを表示する
  const selectedPage =
    pages.find((page) => {
      return page.id === selectedId;
    }) ?? pages[0];

  const updatePages = (updater: (prev: PageData[]) => PageData[]) => {
    void mutate(
      (prev) => {
        return updater(prev ?? []);
      },
      { revalidate: false },
    );
  };

  const updateSelectedPage = (changes: Partial<Omit<PageData, "id">>) => {
    if (!selectedPage) {
      return;
    }
    updatePages((prev) => {
      return prev.map((page) => {
        return page.id === selectedPage.id ? { ...page, ...changes } : page;
      });
    });
  };

  const handleSelect = (id: string) => {
    setSelectedId(id);
  };

  const handleAdd = async () => {
    const createdPage = await createPage({ title: NEW_PAGE_TITLE, body: "" });
    // 失敗したときは undefined になり、createError で画面に伝える
    if (createdPage) {
      setSelectedId(createdPage.id);
    }
  };

  const handleDelete = (id: string) => {
    updatePages((prev) => {
      return prev.filter((page) => {
        return page.id !== id;
      });
    });
  };

  const handleUpdateTitle = (title: string) => {
    updateSelectedPage({ title });
  };

  const handleUpdateContent = (content: string) => {
    updateSelectedPage({ content });
  };

  return {
    createError,
    error,
    handleAdd,
    handleDelete,
    handleSelect,
    handleUpdateContent,
    handleUpdateTitle,
    isCreating,
    isLoading,
    pages,
    selectedId: selectedPage?.id ?? null,
    selectedPage,
  };
};
