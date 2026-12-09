import { Icon } from "@/app/components/atoms/Icon";

type MenuItemProps = {
  /** 削除の処理中など、ゴミ箱ボタンを押させたくないときに true */
  isDeleteDisabled?: boolean;
  isEditing: boolean;
  isSelected: boolean;
  onDelete: () => void;
  onSelect: () => void;
  title: string;
};

/** サイドバーのメニュー 1 行分。編集中はゴミ箱ボタンを表示する */
export const MenuItem = ({
  isDeleteDisabled = false,
  isEditing,
  isSelected,
  onDelete,
  onSelect,
  title,
}: MenuItemProps) => {
  return (
    <li
      className={`flex h-11 items-center rounded-l ${
        isSelected
          ? "bg-background font-bold text-brand"
          : "hover:bg-background"
      }`}
    >
      <button
        type="button"
        aria-current={isSelected ? "page" : undefined}
        onClick={onSelect}
        className="flex h-full min-w-0 flex-1 items-center px-2.5 text-left"
      >
        <span className="truncate">{title}</span>
      </button>
      {isEditing && (
        <button
          type="button"
          aria-label={`「${title}」を削除`}
          disabled={isDeleteDisabled}
          onClick={onDelete}
          className="mr-2.5 shrink-0 rounded text-icon-button enabled:hover:bg-icon-button-hover enabled:active:bg-icon-button-pressed disabled:cursor-not-allowed disabled:opacity-25"
        >
          <Icon src="/icon/delete.svg" />
        </button>
      )}
    </li>
  );
};
