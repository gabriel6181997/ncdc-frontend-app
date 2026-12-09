import { Icon } from "@/app/components/atoms/Icon";
import { Logo } from "@/app/components/atoms/Logo";

type MobileHeaderProps = {
  isMenuOpen: boolean;
  menuId: string;
  onOpenMenu: () => void;
};

/** タブレット・スマホ（1024px 未満）だけに出すヘッダー。ハンバーガーボタンでサイドバーを開く */
export const MobileHeader = ({
  isMenuOpen,
  menuId,
  onOpenMenu,
}: MobileHeaderProps) => {
  return (
    <header className="flex h-16 shrink-0 items-center gap-2.5 border-b border-black-30/40 px-5 lg:hidden">
      <button
        type="button"
        aria-label="メニューを開く"
        aria-expanded={isMenuOpen}
        aria-controls={menuId}
        onClick={onOpenMenu}
        className="flex size-10 items-center justify-center rounded text-text-regular hover:bg-icon-button-hover active:bg-icon-button-pressed"
      >
        <Icon src="/icon/menu.svg" />
      </button>
      <Logo />
    </header>
  );
};
