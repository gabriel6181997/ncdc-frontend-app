import type { ComponentProps } from "react";

type TextAreaProps = ComponentProps<"textarea"> & {
  isInvalid?: boolean;
};

/**
 * 複数行の入力欄。枠線の色はバリデーションの結果（isInvalid）で切り替わる。
 * 大きさ・余白・文字サイズは className で指定する。
 */
export const TextArea = ({
  className = "",
  isInvalid = false,
  ...props
}: TextAreaProps) => {
  return (
    <textarea
      {...props}
      aria-invalid={isInvalid}
      className={`resize-none bg-white outline-none placeholder:text-button-normal ${
        isInvalid ? "border-error" : "border-brand"
      } ${className}`}
    />
  );
};
