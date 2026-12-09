"use client";

import { Spinner } from "@/app/components/atoms/Spinner";
import { PageContent } from "@/app/components/organisms/PageContent";
import { PageTitle } from "@/app/components/organisms/PageTitle";
import { Sidebar } from "@/app/components/organisms/Sidebar";
import { MainLayout } from "@/app/components/templates/MainLayout";
import { useDisclosure } from "@/app/hooks/useDisclosure";
import { usePages } from "@/app/hooks/usePages";

const Page = () => {
  const {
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
    selectedId,
    selectedPage,
    sidebarErrorMessage,
  } = usePages();
  const {
    handleClose: handleCloseSidebar,
    handleOpen: handleOpenSidebar,
    isOpen: isSidebarOpen,
  } = useDisclosure();

  // 1024px 未満でメニューを選んだら、ドロワーを閉じて本文を見せる
  const handleSelectPage = (id: string) => {
    handleSelect(id);
    handleCloseSidebar();
  };

  return (
    <MainLayout
      isSidebarOpen={isSidebarOpen}
      onCloseSidebar={handleCloseSidebar}
      onOpenSidebar={handleOpenSidebar}
      sidebar={
        <Sidebar
          errorMessage={sidebarErrorMessage ?? undefined}
          isAdding={isCreating}
          isDeleting={isDeleting}
          isEditDisabled={isLoading || error !== undefined}
          menuItems={pages}
          onAdd={handleAdd}
          onDelete={handleDelete}
          onSelect={handleSelectPage}
          selectedId={selectedId}
        />
      }
    >
      {isLoading ? (
        <Spinner className="m-auto" />
      ) : error ? (
        <p className="m-auto text-text-light" role="alert">
          ページの取得に失敗しました。バックエンドが起動しているか確認してください。
        </p>
      ) : selectedPage ? (
        <>
          {/* key はページごとに編集状態をリセットするため。兄弟で重ならないよう接頭辞を付ける */}
          <PageTitle
            key={`title-${selectedPage.id}`}
            title={selectedPage.title}
            onSave={handleUpdateTitle}
          />
          <PageContent
            key={`content-${selectedPage.id}`}
            content={selectedPage.content}
            onSave={handleUpdateContent}
          />
        </>
      ) : (
        <p className="m-auto text-text-light">
          ページがありません。サイドバーの Edit から「New
          page」で追加してください。
        </p>
      )}
    </MainLayout>
  );
};

export default Page;
