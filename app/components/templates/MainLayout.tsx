import type { ReactNode } from "react";

import { Footer } from "@/app/components/organisms/Footer";

type MainLayoutProps = {
  children: ReactNode;
  sidebar: ReactNode;
};

/**
 * メイン画面の骨組み。左にサイドバー、右にメインのカードとフッターを配置する。
 * 中身は props で受け取り、データや状態は持たない。
 */
export const MainLayout = ({ children, sidebar }: MainLayoutProps) => {
  return (
    <div className="flex h-screen overflow-hidden bg-white">
      {sidebar}

      <div className="flex min-w-0 flex-1 flex-col">
        <main className="mx-10 mt-7.5 flex min-h-0 flex-1 flex-col gap-5 rounded-2xl bg-background p-7.5">
          {children}
        </main>

        <Footer />
      </div>
    </div>
  );
};
