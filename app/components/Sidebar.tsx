"use client";

import Image from "next/image";
import { useState } from "react";

import { EditButton } from "@/app/components/EditButton";
import { Icon } from "@/app/components/Icon";
import { IconButton } from "@/app/components/IconButton";

type MenuItem = {
  id: string;
  title: string;
};

type SidebarProps = {
  menuItems: MenuItem[];
  onAdd: () => void;
  onDelete: (id: string) => void;
  onSelect: (id: string) => void;
  selectedId: string | null;
};

export const Sidebar = ({
  menuItems,
  onAdd,
  onDelete,
  onSelect,
  selectedId,
}: SidebarProps) => {
  const [isEditing, setIsEditing] = useState(false);

  const handleStartEdit = () => {
    setIsEditing(true);
  };

  const handleFinishEdit = () => {
    setIsEditing(false);
  };

  return (
    <aside className="flex w-70 shrink-0 flex-col border-r border-black-30/40 bg-white">
      <div className="px-10 pt-7.5 pb-5">
        <h1 className="flex h-8 items-center gap-1 text-title font-bold">
          <Image src="/icon/logo.svg" alt="" width={32} height={32} priority />
          ServiceName
        </h1>
      </div>

      <nav className="flex-1 overflow-y-auto pl-10">
        <ul>
          {menuItems.map((item) => {
            const isSelected = item.id === selectedId;
            return (
              <li
                key={item.id}
                className={`flex h-11 items-center rounded-l ${
                  isSelected
                    ? "bg-background font-bold text-brand"
                    : "hover:bg-background"
                }`}
              >
                <button
                  type="button"
                  aria-current={isSelected ? "page" : undefined}
                  onClick={() => {
                    onSelect(item.id);
                  }}
                  className="flex h-full min-w-0 flex-1 items-center px-2.5 text-left"
                >
                  <span className="truncate">{item.title}</span>
                </button>
                {isEditing && (
                  <button
                    type="button"
                    aria-label={`「${item.title}」を削除`}
                    onClick={() => {
                      onDelete(item.id);
                    }}
                    className="mr-2.5 shrink-0 rounded text-icon-button enabled:hover:bg-icon-button-hover enabled:active:bg-icon-button-pressed disabled:cursor-not-allowed disabled:opacity-25"
                  >
                    <Icon src="/icon/delete.svg" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      {isEditing ? (
        <div className="flex h-16 shrink-0 items-center justify-between bg-background pr-2.5 pl-10">
          <IconButton
            icon="/icon/+.svg"
            label="New page"
            onClick={onAdd}
            variant="secondary"
          />
          <IconButton
            icon="/icon/done.svg"
            label="Done"
            onClick={handleFinishEdit}
          />
        </div>
      ) : (
        <div className="flex h-16 shrink-0 items-center justify-end bg-background px-2.5">
          <EditButton onClick={handleStartEdit} />
        </div>
      )}
    </aside>
  );
};
