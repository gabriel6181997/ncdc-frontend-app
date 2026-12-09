import { useState } from "react";

import type { PageData } from "@/app/data/initialPages";
import {
  INITIAL_PAGES,
  INITIAL_SELECTED_ID,
  NEW_PAGE_TITLE,
} from "@/app/data/initialPages";

/**
 * ページ一覧と選択中のページを管理するフック。
 * 追加・削除・選択と、選択中ページのタイトル・本文の更新を提供する。
 */
export const usePages = () => {
  const [pages, setPages] = useState<PageData[]>(INITIAL_PAGES);
  const [selectedId, setSelectedId] = useState<string | null>(
    INITIAL_SELECTED_ID,
  );

  const selectedPage = pages.find((page) => {
    return page.id === selectedId;
  });

  const updateSelectedPage = (changes: Partial<Omit<PageData, "id">>) => {
    setPages((prev) => {
      return prev.map((page) => {
        return page.id === selectedId ? { ...page, ...changes } : page;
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
    setPages((prev) => {
      return [...prev, newPage];
    });
    setSelectedId(newPage.id);
  };

  const handleDelete = (id: string) => {
    const remainingPages = pages.filter((page) => {
      return page.id !== id;
    });
    setPages(remainingPages);
    if (id === selectedId) {
      setSelectedId(remainingPages[0]?.id ?? null);
    }
  };

  const handleUpdateTitle = (title: string) => {
    updateSelectedPage({ title });
  };

  const handleUpdateContent = (content: string) => {
    updateSelectedPage({ content });
  };

  return {
    handleAdd,
    handleDelete,
    handleSelect,
    handleUpdateContent,
    handleUpdateTitle,
    pages,
    selectedId,
    selectedPage,
  };
};
