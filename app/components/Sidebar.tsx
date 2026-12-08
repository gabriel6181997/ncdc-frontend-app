import Image from "next/image";

import { EditButton } from "@/app/components/EditButton";

type SidebarProps = {
  menuItems: string[];
  selectedTitle: string;
};

export const Sidebar = ({ menuItems, selectedTitle }: SidebarProps) => {
  return (
    <aside className="flex w-70 shrink-0 flex-col border-r border-black-30/40 bg-white">
      <div className="px-10 pt-7.5 pb-5">
        <h1 className="flex h-8 items-center gap-1 text-2xl font-bold">
          <Image src="/icon/logo.svg" alt="" width={32} height={32} priority />
          ServiceName
        </h1>
      </div>

      <nav className="flex-1 overflow-y-auto pl-10">
        <ul>
          {menuItems.map((title) => {
            const isSelected = title === selectedTitle;
            return (
              <li key={title}>
                <button
                  type="button"
                  aria-current={isSelected ? "page" : undefined}
                  className={`flex h-11 w-full items-center rounded-l px-2.5 text-left ${
                    isSelected
                      ? "bg-background font-bold text-brand"
                      : "hover:bg-background"
                  }`}
                >
                  {title}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="flex h-16 shrink-0 items-center justify-end bg-background px-2.5">
        <EditButton />
      </div>
    </aside>
  );
};
