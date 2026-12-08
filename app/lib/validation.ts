export const TITLE_MIN_LENGTH = 1;
export const TITLE_MAX_LENGTH = 50;

/**
 * 文字数を数える。
 * 絵文字などを 1 文字として数えるため、String.length ではなくコードポイント単位で数える。
 */
const countCharacters = (value: string) => {
  return [...value].length;
};

/**
 * タイトルのバリデーション（前後の空白を除いて 1〜50 文字）。
 * 問題がなければ null、あればエラーメッセージを返す。
 */
export const validateTitle = (title: string): string | null => {
  const length = countCharacters(title.trim());
  if (length < TITLE_MIN_LENGTH) {
    return "タイトルを入力してください";
  }
  if (length > TITLE_MAX_LENGTH) {
    return `タイトルは${TITLE_MAX_LENGTH}文字以内で入力してください（現在${length}文字）`;
  }
  return null;
};
