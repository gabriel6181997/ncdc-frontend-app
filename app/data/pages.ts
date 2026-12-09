export type PageData = {
  id: string;
  title: string;
  /** 本文。段落の間は空行（\n\n）で区切る */
  content: string;
};

export const NEW_PAGE_TITLE = "新しいページ";
