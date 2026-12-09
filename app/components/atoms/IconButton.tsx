import { Icon } from "@/app/components/atoms/Icon";

type IconButtonProps = {
  disabled?: boolean;
  icon: string;
  label: string;
  onClick?: () => void;
  size?: "default" | "small";
  variant?: "primary" | "secondary" | "normal";
};

/** [A03] 02. ボタンカラー / ボタンバリエーション */
const VARIANT_CLASS_NAMES = {
  primary:
    "bg-button-primary text-white enabled:hover:bg-button-primary-hover enabled:active:bg-button-primary-pressed",
  secondary:
    "border-2 border-button-secondary bg-white text-brand enabled:hover:bg-button-secondary-hover enabled:active:bg-button-secondary-pressed",
  normal:
    "bg-button-normal text-white enabled:hover:bg-button-normal-hover enabled:active:bg-button-normal-pressed",
};

/** [A03] 01. ボタンサイズ（高さ 40px、最小幅 40px） */
const SIZE_CLASS_NAMES = {
  default: "w-[90px]",
  small: "px-0.5",
};

export const IconButton = ({
  disabled = false,
  icon,
  label,
  onClick,
  size = "default",
  variant = "primary",
}: IconButtonProps) => {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex h-10 min-w-10 shrink-0 flex-col items-center justify-center rounded text-minimum font-bold leading-none disabled:cursor-not-allowed disabled:opacity-25 ${SIZE_CLASS_NAMES[size]} ${VARIANT_CLASS_NAMES[variant]}`}
    >
      <Icon src={icon} />
      {label}
    </button>
  );
};
