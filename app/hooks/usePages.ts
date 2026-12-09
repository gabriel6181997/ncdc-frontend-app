import { useState } from "react";

import { NEW_PAGE_TITLE } from "@/app/data/pages";
import { useContent } from "@/app/hooks/useContent";
import { useContentList } from "@/app/hooks/useContentList";
import { useCreateContent } from "@/app/hooks/useCreateContent";
import { useDeleteContent } from "@/app/hooks/useDeleteContent";
import { useUpdateContent } from "@/app/hooks/useUpdateContent";

/**
 * ページ一覧と選択中のページを管理するフック。
 * 一覧はコンテンツ一覧 API、表示中のページはコンテンツ取得 API から取得し、
 * 追加・削除・タイトルと本文の更新はそれぞれの API で行う。
 */
export const usePages = () => {
  const { data: pages = [], error, isLoading } = useContentList();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  /** サイドバーでの追加・削除に失敗したときのメッセージ */
  const [sidebarErrorMessage, setSidebarErrorMessage] = useState<string | null>(
    null,
  );
  const { isMutating: isCreating, trigger: createPage } = useCreateContent();
  const { trigger: updatePage } = useUpdateContent();
  const { isMutating: isDeleting, trigger: deletePage } = useDeleteContent();

  // 未選択、または選択中のページが無くなったときは先頭のページを表示する
  const selectedListPage =
    pages.find((page) => {
      return page.id === selectedId;
    }) ?? pages[0];
  // 表示するページはコンテンツ取得 API で取り直す。届くまでは一覧の内容を表示する
  const { data: selectedPage } = useContent(
    selectedListPage?.id,
    selectedListPage,
  );

  /** 選択中のページを更新 API で保存する。失敗したときは例外を投げる */
  const saveSelectedPage = async (changes: {
    body?: string;
    title?: string;
  }) => {
    if (!selectedPage) {
      return;
    }
    await updatePage({ id: selectedPage.id, ...changes });
  };

  const handleSelect = (id: string) => {
    setSelectedId(id);
  };

  const handleAdd = async () => {
    setSidebarErrorMessage(null);
    const createdPage = await createPage({ title: NEW_PAGE_TITLE, body: "" });
    // 失敗したときは undefined になる
    if (!createdPage) {
      setSidebarErrorMessage("ページの追加に失敗しました。");
      return;
    }
    setSelectedId(createdPage.id);
  };

  const handleDelete = async (id: string) => {
    setSidebarErrorMessage(null);
    const deletedId = await deletePage(id);
    // 失敗したときは undefined になり、ページは一覧に残る
    if (!deletedId) {
      setSidebarErrorMessage("ページの削除に失敗しました。");
    }
  };

  const handleUpdateTitle = async (title: string) => {
    await saveSelectedPage({ title });
  };

  const handleUpdateContent = async (content: string) => {
    await saveSelectedPage({ body: content });
  };

  return {
    error,
    handleAdd,
    handleDelete,
    handleSelect,
    handleUpdateContent,
    handleUpdateTitle,
    isCreating,
    isDeleting,
    isLoading,
    pages,
    selectedId: selectedPage?.id ?? null,
    selectedPage,
    sidebarErrorMessage,
  };
};
