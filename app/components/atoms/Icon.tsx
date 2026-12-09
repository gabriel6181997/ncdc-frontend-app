type IconProps = {
  className?: string;
  src: string;
};

/**
 * SVG アイコンを文字色（currentColor）で塗って表示する。
 * ボタンの状態に合わせてアイコンの色を変えられるよう、CSS の mask で描画している。
 */
export const Icon = ({ className = "", src }: IconProps) => {
  const maskImage = `url("${src}")`;
  return (
    <span
      aria-hidden="true"
      className={`inline-block size-6 shrink-0 bg-current ${className}`}
      style={{
        maskImage,
        WebkitMaskImage: maskImage,
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskSize: "contain",
        WebkitMaskSize: "contain",
      }}
    />
  );
};
