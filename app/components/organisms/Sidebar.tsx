"use client";

import { useState } from "react";

import { ErrorMessage } from "@/app/components/atoms/ErrorMessage";
import { IconButton } from "@/app/components/atoms/IconButton";
import { Logo } from "@/app/components/atoms/Logo";
import { ConfirmDialog } from "@/app/components/molecules/ConfirmDialog";
import { EditButton } from "@/app/components/molecules/EditButton";
import { MenuItem } from "@/app/components/molecules/MenuItem";

type SidebarMenuItem = {
  id: string;
  title: string;
};

type SidebarProps = {
  /** ページの追加・削除に失敗したときに表示するメッセージ（編集中だけ表示する） */
  errorMessage?: string;
  /** ページの追加中は true。New page を押せなくする */
  isAdding?: boolean;
  /** ページの削除中は true。ゴミ箱ボタンを押せなくする */
  isDeleting?: boolean;
  /** 一覧の読み込み中など、編集を始めさせたくないときに true */
  isEditDisabled?: boolean;
  menuItems: SidebarMenuItem[];
  onAdd: () => void;
  onDelete: (id: string) => void;
  onSelect: (id: string) => void;
  selectedId: string | null;
};

export const Sidebar = ({
  errorMessage,
  isAdding = false,
  isDeleting = false,
  isEditDisabled = false,
  menuItems,
  onAdd,
  onDelete,
  onSelect,
  selectedId,
}: SidebarProps) => {
  const [isEditing, setIsEditing] = useState(false);
  /** 削除の確認中のページ。null のときは確認ダイアログを出さない */
  const [deleteTarget, setDeleteTarget] = useState<SidebarMenuItem | null>(
    null,
  );

  const handleStartEdit = () => {
    setIsEditing(true);
  };

  const handleFinishEdit = () => {
    setIsEditing(false);
  };

  const handleCancelDelete = () => {
    setDeleteTarget(null);
  };

  const handleConfirmDelete = () => {
    if (deleteTarget) {
      onDelete(deleteTarget.id);
    }
    setDeleteTarget(null);
  };

  return (
    <aside className="flex w-70 shrink-0 flex-col border-r border-black-30/40 bg-white">
      <div className="px-10 pt-7.5 pb-5">
        <Logo />
      </div>

      <nav className="flex-1 overflow-y-auto pl-10">
        <ul>
          {menuItems.map((item) => {
            return (
              <MenuItem
                key={item.id}
                title={item.title}
                isDeleteDisabled={isDeleting}
                isEditing={isEditing}
                isSelected={item.id === selectedId}
                onDelete={() => {
                  setDeleteTarget(item);
                }}
                onSelect={() => {
                  onSelect(item.id);
                }}
              />
            );
          })}
        </ul>
      </nav>

      {isEditing && errorMessage ? (
        <ErrorMessage
          id="sidebar-error"
          message={errorMessage}
          className="bg-background px-10 pt-2.5"
        />
      ) : null}

      {isEditing ? (
        <div className="flex h-16 shrink-0 items-center justify-between bg-background pr-2.5 pl-10">
          <IconButton
            disabled={isAdding}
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
          <EditButton disabled={isEditDisabled} onClick={handleStartEdit} />
        </div>
      )}

      {deleteTarget && (
        <ConfirmDialog
          title="ページの削除"
          message={`「${deleteTarget.title}」を削除しますか？削除したページは元に戻せません。`}
          confirmIcon="/icon/delete.svg"
          confirmLabel="Delete"
          onCancel={handleCancelDelete}
          onConfirm={handleConfirmDelete}
        />
      )}
    </aside>
  );
};
