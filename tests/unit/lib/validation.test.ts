import {
  CONTENT_MAX_LENGTH,
  CONTENT_MIN_LENGTH,
  TITLE_MAX_LENGTH,
  validateContent,
  validateTitle,
} from "@/app/lib/validation";

/** 指定した文字数の文字列を作る */
const repeat = (char: string, length: number) => {
  return char.repeat(length);
};

describe("validateTitle（タイトル：1〜50 文字）", () => {
  it.each([
    ["1 文字（下限）", repeat("あ", 1)],
    ["50 文字（上限）", repeat("あ", TITLE_MAX_LENGTH)],
  ])("%s は OK", (_label, title) => {
    expect(validateTitle(title)).toBeNull();
  });

  it.each([
    ["空文字", ""],
    ["空白だけ", "   "],
    ["全角スペースと改行だけ", "　\n"],
  ])("%s は未入力のエラー", (_label, title) => {
    expect(validateTitle(title)).toBe("タイトルを入力してください");
  });

  it("51 文字は文字数オーバーのエラーで、今の文字数も伝える", () => {
    expect(validateTitle(repeat("あ", TITLE_MAX_LENGTH + 1))).toBe(
      "タイトルは50文字以内で入力してください（現在51文字）",
    );
  });

  it("前後の空白は文字数に数えない", () => {
    expect(validateTitle(`  ${repeat("あ", TITLE_MAX_LENGTH)}  `)).toBeNull();
  });

  it("途中の空白は文字数に数える", () => {
    // 25 文字 + 空白 1 文字 + 25 文字 = 51 文字
    const title = `${repeat("あ", 25)} ${repeat("あ", 25)}`;
    expect(validateTitle(title)).toBe(
      "タイトルは50文字以内で入力してください（現在51文字）",
    );
  });

  it("絵文字は 1 文字として数える（String.length では 2 になる文字）", () => {
    const emoji = "😀";
    expect(emoji.length).toBe(2);
    expect(validateTitle(repeat(emoji, TITLE_MAX_LENGTH))).toBeNull();
    expect(validateTitle(repeat(emoji, TITLE_MAX_LENGTH + 1))).toBe(
      "タイトルは50文字以内で入力してください（現在51文字）",
    );
  });
});

describe("validateContent（本文：10〜2000 文字）", () => {
  it.each([
    ["10 文字（下限）", repeat("あ", CONTENT_MIN_LENGTH)],
    ["2000 文字（上限）", repeat("あ", CONTENT_MAX_LENGTH)],
  ])("%s は OK", (_label, content) => {
    expect(validateContent(content)).toBeNull();
  });

  it.each([
    ["空文字", "", 0],
    ["9 文字", repeat("あ", CONTENT_MIN_LENGTH - 1), 9],
  ])(
    "%s は文字数不足のエラーで、今の文字数も伝える",
    (_label, content, length) => {
      expect(validateContent(content)).toBe(
        `本文は10文字以上で入力してください（現在${length}文字）`,
      );
    },
  );

  it("2001 文字は文字数オーバーのエラーで、今の文字数も伝える", () => {
    expect(validateContent(repeat("あ", CONTENT_MAX_LENGTH + 1))).toBe(
      "本文は2000文字以内で入力してください（現在2001文字）",
    );
  });

  it("前後の空白・改行は文字数に数えない", () => {
    // 前後を除くと 9 文字なのでエラーになる
    const content = `\n\n  ${repeat("あ", CONTENT_MIN_LENGTH - 1)}  \n`;
    expect(validateContent(content)).toBe(
      "本文は10文字以上で入力してください（現在9文字）",
    );
  });

  it("途中の改行は 1 文字として数える", () => {
    // 5 文字 + 改行 1 文字 + 4 文字 = 10 文字
    const content = `${repeat("あ", 5)}\n${repeat("あ", 4)}`;
    expect(validateContent(content)).toBeNull();
  });

  it("段落の区切り（空行）は改行 2 文字として数える", () => {
    // 4 文字 + 改行 2 文字 + 3 文字 = 9 文字
    const content = `${repeat("あ", 4)}\n\n${repeat("あ", 3)}`;
    expect(validateContent(content)).toBe(
      "本文は10文字以上で入力してください（現在9文字）",
    );
  });

  it("絵文字は 1 文字として数える（String.length では 2 になる文字）", () => {
    // 上限ちょうどで確かめる（String.length で数えると 4000 文字になりエラーになる）
    expect(validateContent(repeat("😀", CONTENT_MAX_LENGTH))).toBeNull();
    expect(validateContent(repeat("😀", CONTENT_MAX_LENGTH + 1))).toBe(
      "本文は2000文字以内で入力してください（現在2001文字）",
    );
  });
});
