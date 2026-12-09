import { useState } from "react";

import type { PageData } from "@/app/data/pages";
import { NEW_PAGE_TITLE } from "@/app/data/pages";
import { useContentList } from "@/app/hooks/useContentList";

/**
 * ページ一覧と選択中のページを管理するフック。
 * 一覧はコンテンツ一覧 API から取得し、追加・削除・選択と、選択中ページのタイトル・本文の更新を提供する。
 * 追加・削除・更新は今のところ SWR のキャッシュだけを書き換える（API への反映は未実装）。
 */
export const usePages = () => {
  const { data: pages = [], error, isLoading, mutate } = useContentList();
  const [selectedId, setSelectedId] = useState<string | null>(null);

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

  const handleAdd = () => {
    const newPage: PageData = {
      id: crypto.randomUUID(),
      title: NEW_PAGE_TITLE,
      content: "",
    };
    updatePages((prev) => {
      return [...prev, newPage];
    });
    setSelectedId(newPage.id);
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
    error,
    handleAdd,
    handleDelete,
    handleSelect,
    handleUpdateContent,
    handleUpdateTitle,
    isLoading,
    pages,
    selectedId: selectedPage?.id ?? null,
    selectedPage,
  };
};
