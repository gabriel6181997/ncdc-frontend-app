export const TITLE_MIN_LENGTH = 1;
export const TITLE_MAX_LENGTH = 50;
export const CONTENT_MIN_LENGTH = 10;
export const CONTENT_MAX_LENGTH = 2000;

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

/**
 * 本文のバリデーション（前後の空白・改行を除いて 10〜2000 文字。途中の改行は 1 文字と数える）。
 * 問題がなければ null、あればエラーメッセージを返す。
 */
export const validateContent = (content: string): string | null => {
  const length = countCharacters(content.trim());
  if (length < CONTENT_MIN_LENGTH) {
    return `本文は${CONTENT_MIN_LENGTH}文字以上で入力してください（現在${length}文字）`;
  }
  if (length > CONTENT_MAX_LENGTH) {
    return `本文は${CONTENT_MAX_LENGTH}文字以内で入力してください（現在${length}文字）`;
  }
  return null;
};
