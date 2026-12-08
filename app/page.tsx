import Image from "next/image";

const MENU_ITEMS = [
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

const SELECTED_TITLE = "坊ちゃん";

const SAMPLE_PARAGRAPH =
  "親譲りの無鉄砲で小供の時から損ばかりしている。小学校に居る時分学校の二階から飛び降りて一週間ほど腰を抜かした事がある。なぜそんな無闇をしたと聞く人があるかも知れぬ。別段深い理由でもない。新築の二階から首を出していたら、同級生の一人が冗談に、いくら威張っても、そこから飛び降りる事は出来まい。弱虫やーい。と囃したからである。小使に負ぶさって帰って来た時、おやじが大きな眼をして二階ぐらいから飛び降りて腰を抜かす奴があるかと云ったから、この次は抜かさずに飛んで見せますと答えた。";

const PARAGRAPHS = Array.from({ length: 6 }, (_, i) => {
  return { id: i, text: SAMPLE_PARAGRAPH };
});

const EditButton = () => {
  return (
    <button
      type="button"
      className="flex h-10 w-[90px] shrink-0 flex-col items-center justify-center rounded bg-button-primary text-[10px] font-bold leading-none text-white hover:opacity-80"
    >
      <Image src="/icon/edit.svg" alt="" width={24} height={24} />
      Edit
    </button>
  );
};

const Sidebar = () => {
  return (
    <aside className="flex w-70 shrink-0 flex-col border-r border-black-30/40 bg-white">
      <div className="px-10 pt-7.5 pb-5">
        <h1 className="flex h-8 items-center gap-1 text-2xl font-bold">
          <Image src="/icon/logo.svg" alt="" width={32} height={32} priority />
          ServiceName
        </h1>
      </div>

      <nav className="flex-1 overflow-y-auto pl-10">
        <ul>
          {MENU_ITEMS.map((title) => {
            const isSelected = title === SELECTED_TITLE;
            return (
              <li key={title}>
                <button
                  type="button"
                  aria-current={isSelected ? "page" : undefined}
                  className={`flex h-11 w-full items-center rounded-l px-2.5 text-left ${
                    isSelected
                      ? "bg-background font-bold text-brand"
                      : "hover:bg-background"
                  }`}
                >
                  {title}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="flex h-16 shrink-0 items-center justify-end bg-background px-2.5">
        <EditButton />
      </div>
    </aside>
  );
};

const Page = () => {
  return (
    <div className="flex h-screen overflow-hidden bg-white">
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <main className="mx-10 mt-7.5 flex min-h-0 flex-1 flex-col gap-5 rounded-2xl bg-background p-7.5">
          <div className="flex items-center gap-5">
            <h2 className="flex-1 text-2xl font-bold">{SELECTED_TITLE}</h2>
            <EditButton />
          </div>

          <div className="flex min-h-0 flex-1 items-start gap-5">
            <article className="h-full flex-1 space-y-6 overflow-y-auto rounded-lg bg-white p-7.5 leading-6">
              {PARAGRAPHS.map((paragraph) => {
                return <p key={paragraph.id}>{paragraph.text}</p>;
              })}
            </article>
            <EditButton />
          </div>
        </main>

        <footer className="flex h-16 shrink-0 items-center justify-between px-10 text-xs">
          <small className="text-xs">Copyright © 2021 Sample</small>
          <span>運営会社</span>
        </footer>
      </div>
    </div>
  );
};

export default Page;
