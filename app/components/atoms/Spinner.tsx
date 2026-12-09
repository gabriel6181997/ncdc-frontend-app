type SpinnerProps = {
  className?: string;
  /** 読み上げ用の文言。画面には表示しない */
  label?: string;
};

/**
 * 読み込み中を示す、回転するリング。
 * 表示位置は className で指定する。
 */
export const Spinner = ({
  className = "",
  label = "読み込み中",
}: SpinnerProps) => {
  return (
    <div role="status" className={className}>
      <span
        aria-hidden="true"
        className="block size-10 animate-spin rounded-full border-4 border-background-dark border-t-brand motion-reduce:animate-[spin_1.5s_linear_infinite]"
      />
      <span className="sr-only">{label}</span>
    </div>
  );
};
