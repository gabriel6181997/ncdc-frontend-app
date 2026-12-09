type ErrorMessageProps = {
  className?: string;
  id: string;
  message: string;
};

/**
 * 入力エラーの文言。入力欄の aria-describedby に id を渡して紐づける。
 * 表示位置は className で指定する。
 */
export const ErrorMessage = ({
  className = "",
  id,
  message,
}: ErrorMessageProps) => {
  return (
    <p id={id} role="alert" className={`text-caption text-error ${className}`}>
      {message}
    </p>
  );
};
