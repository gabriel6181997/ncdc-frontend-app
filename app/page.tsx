"use client";

import { PageContent } from "@/app/components/organisms/PageContent";
import { PageTitle } from "@/app/components/organisms/PageTitle";
import { Sidebar } from "@/app/components/organisms/Sidebar";
import { MainLayout } from "@/app/components/templates/MainLayout";
import { usePages } from "@/app/hooks/usePages";

const Page = () => {
  const {
    handleAdd,
    handleDelete,
    handleSelect,
    handleUpdateContent,
    handleUpdateTitle,
    pages,
    selectedId,
    selectedPage,
  } = usePages();

  return (
    <MainLayout
      sidebar={
        <Sidebar
          menuItems={pages}
          onAdd={handleAdd}
          onDelete={handleDelete}
          onSelect={handleSelect}
          selectedId={selectedId}
        />
      }
    >
      {selectedPage ? (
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
