"use client";

import { useState } from "react";

import { PageContent } from "@/app/components/PageContent";
import { PageTitle } from "@/app/components/PageTitle";
import { Sidebar } from "@/app/components/Sidebar";

type PageData = {
  id: string;
  title: string;
  /** 本文。段落の間は空行（\n\n）で区切る */
  content: string;
};

const SAMPLE_PARAGRAPH =
  "親譲りの無鉄砲で小供の時から損ばかりしている。小学校に居る時分学校の二階から飛び降りて一週間ほど腰を抜かした事がある。なぜそんな無闇をしたと聞く人があるかも知れぬ。別段深い理由でもない。新築の二階から首を出していたら、同級生の一人が冗談に、いくら威張っても、そこから飛び降りる事は出来まい。弱虫やーい。と囃したからである。小使に負ぶさって帰って来た時、おやじが大きな眼をして二階ぐらいから飛び降りて腰を抜かす奴があるかと云ったから、この次は抜かさずに飛んで見せますと答えた。";

const INITIAL_TITLES = [
  "こころ",
  "我輩は猫である",
  "坊ちゃん",
  "学問のすゝめ",
  "羅生門",
  "蜘蛛の糸",
  "走れメロス",
  "伊豆の踊子",
  "注文の多い料理店",
  "銀河鉄道の夜",
];

const INITIAL_PAGES: PageData[] = INITIAL_TITLES.map((title, i) => {
  return {
    id: String(i + 1),
    title,
    content: Array.from({ length: 6 }, () => {
      return SAMPLE_PARAGRAPH;
    }).join("\n\n"),
  };
});

const NEW_PAGE_TITLE = "新しいページ";

const Page = () => {
  const [pages, setPages] = useState<PageData[]>(INITIAL_PAGES);
  const [selectedId, setSelectedId] = useState<string | null>("3");

  const selectedPage = pages.find((page) => {
    return page.id === selectedId;
  });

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

  const handleUpdateTitle = (id: string, title: string) => {
    setPages((prev) => {
      return prev.map((page) => {
        return page.id === id ? { ...page, title } : page;
      });
    });
  };

  const handleUpdateContent = (id: string, content: string) => {
    setPages((prev) => {
      return prev.map((page) => {
        return page.id === id ? { ...page, content } : page;
      });
    });
  };

  return (
    <div className="flex h-screen overflow-hidden bg-white">
      <Sidebar
        menuItems={pages}
        onAdd={handleAdd}
        onDelete={handleDelete}
        onSelect={handleSelect}
        selectedId={selectedId}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <main className="mx-10 mt-7.5 flex min-h-0 flex-1 flex-col gap-5 rounded-2xl bg-background p-7.5">
          {selectedPage ? (
            <>
              {/* key はページごとに編集状態をリセットするため。兄弟で重ならないよう接頭辞を付ける */}
              <PageTitle
                key={`title-${selectedPage.id}`}
                title={selectedPage.title}
                onSave={(title) => {
                  handleUpdateTitle(selectedPage.id, title);
                }}
              />

              <PageContent
                key={`content-${selectedPage.id}`}
                content={selectedPage.content}
                onSave={(content) => {
                  handleUpdateContent(selectedPage.id, content);
                }}
              />
            </>
          ) : (
            <p className="m-auto text-text-light">
              ページがありません。サイドバーの Edit から「New
              page」で追加してください。
            </p>
          )}
        </main>

        <footer className="flex h-16 shrink-0 items-center justify-between px-10 text-caption">
          <small className="text-caption">Copyright © 2021 Sample</small>
          <span>運営会社</span>
        </footer>
      </div>
    </div>
  );
};

export default Page;
