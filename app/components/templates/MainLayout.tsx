import type { ReactNode } from "react";

import { Icon } from "@/app/components/atoms/Icon";
import { Footer } from "@/app/components/organisms/Footer";
import { MobileHeader } from "@/app/components/organisms/MobileHeader";

const SIDEBAR_ID = "sidebar";

type MainLayoutProps = {
  children: ReactNode;
  isSidebarOpen: boolean;
  onCloseSidebar: () => void;
  onOpenSidebar: () => void;
  sidebar: ReactNode;
};

/**
 * メイン画面の骨組み。左にサイドバー、右にメインのカードとフッターを配置する。
 * 1024px 未満（タブレット・スマホ）では、サイドバーを左から出るドロワーにし、上にヘッダーを出す。
 * 中身と開閉の状態は props で受け取り、データや状態は持たない。
 */
export const MainLayout = ({
  children,
  isSidebarOpen,
  onCloseSidebar,
  onOpenSidebar,
  sidebar,
}: MainLayoutProps) => {
  return (
    <div className="flex h-screen overflow-hidden bg-white">
      {/* ドロワーの後ろの暗い背景。押すと閉じる（1024px 未満のみ） */}
      <div
        aria-hidden="true"
        onClick={onCloseSidebar}
        className={`fixed inset-0 z-30 bg-black/40 transition-opacity duration-200 lg:hidden ${
          isSidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* 閉じている間は invisible にして、Tab キーや読み上げの対象から外す */}
      <div
        id={SIDEBAR_ID}
        className={`flex max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:z-40 max-lg:transition-[translate,visibility] max-lg:duration-200 ${
          isSidebarOpen
            ? "max-lg:translate-x-0"
            : "max-lg:invisible max-lg:-translate-x-full"
        }`}
      >
        {sidebar}
        <button
          type="button"
          aria-label="メニューを閉じる"
          onClick={onCloseSidebar}
          className="absolute top-2.5 right-2.5 flex size-10 items-center justify-center rounded text-text-light hover:bg-icon-button-hover active:bg-icon-button-pressed lg:hidden"
        >
          <Icon src="/icon/cancel.svg" />
        </button>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader
          isMenuOpen={isSidebarOpen}
          menuId={SIDEBAR_ID}
          onOpenMenu={onOpenSidebar}
        />

        <main className="mx-10 mt-7.5 flex min-h-0 flex-1 flex-col gap-5 rounded-2xl bg-background p-7.5 max-lg:mx-5 max-lg:mt-5 max-lg:p-5">
          {children}
        </main>

        <Footer />
      </div>
    </div>
  );
};
