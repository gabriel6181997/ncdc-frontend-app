import type { ComponentProps } from "react";

type TextInputProps = Omit<ComponentProps<"input">, "type"> & {
  isInvalid?: boolean;
};

/**
 * 1 行の入力欄。枠線の色はバリデーションの結果（isInvalid）で切り替わる。
 * 大きさ・余白・文字サイズは className で指定する。
 */
export const TextInput = ({
  className = "",
  isInvalid = false,
  ...props
}: TextInputProps) => {
  return (
    <input
      {...props}
      type="text"
      aria-invalid={isInvalid}
      className={`bg-white outline-none ${
        isInvalid ? "border-error" : "border-brand"
      } ${className}`}
    />
  );
};
