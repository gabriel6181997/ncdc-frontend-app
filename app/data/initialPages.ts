export type PageData = {
  id: string;
  title: string;
  /** 本文。段落の間は空行（\n\n）で区切る */
  content: string;
};

export const NEW_PAGE_TITLE = "新しいページ";

export const INITIAL_SELECTED_ID = "3";

const SAMPLE_PARAGRAPH =
  "親譲りの無鉄砲で小供の時から損ばかりしている。小学校に居る時分学校の二階から飛び降りて一週間ほど腰を抜かした事がある。なぜそんな無闇をしたと聞く人があるかも知れぬ。別段深い理由でもない。新築の二階から首を出していたら、同級生の一人が冗談に、いくら威張っても、そこから飛び降りる事は出来まい。弱虫やーい。と囃したからである。小使に負ぶさって帰って来た時、おやじが大きな眼をして二階ぐらいから飛び降りて腰を抜かす奴があるかと云ったから、この次は抜かさずに飛んで見せますと答えた。";

const INITIAL_TITLES = [
  "こころ",
  "我輩は猫である",
  "坊ちゃん",
  "学問のすゝめ",
  "羅生門",
  "蜘蛛の糸",
  "走れメロス",
  "伊豆の踊子",
  "注文の多い料理店",
  "銀河鉄道の夜",
];

/** API とつなぐまでの仮データ */
export const INITIAL_PAGES: PageData[] = INITIAL_TITLES.map((title, i) => {
  return {
    id: String(i + 1),
    title,
    content: Array.from({ length: 6 }, () => {
      return SAMPLE_PARAGRAPH;
    }).join("\n\n"),
  };
});
