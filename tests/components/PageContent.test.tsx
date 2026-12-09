import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { PageContent } from "@/app/components/organisms/PageContent";

const CONTENT = "親譲りの無鉄砲で小供の時から損ばかりしている。";

const renderContent = (content = CONTENT) => {
  const onSave = jest.fn<Promise<void>, [string]>().mockResolvedValue();
  const user = userEvent.setup();
  render(<PageContent content={content} onSave={onSave} />);
  return { onSave, user };
};

/** Edit を押して、本文の入力欄を返す */
const startEdit = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole("button", { name: "Edit" }));
  return screen.getByRole("textbox", { name: "本文" });
};

describe("PageContent", () => {
  it("本文を表示する", () => {
    renderContent();
    expect(screen.getByText(CONTENT)).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("Edit を押すと、今の本文が入った入力欄に切り替わり、フォーカスが当たる", async () => {
    const { user } = renderContent();
    const textarea = await startEdit(user);
    expect(textarea).toHaveValue(CONTENT);
    expect(textarea).toHaveFocus();
  });

  it("Save を押すと、入力した本文で保存し、表示に戻る", async () => {
    const { onSave, user } = renderContent();
    const textarea = await startEdit(user);
    await user.clear(textarea);
    await user.type(textarea, "新しい本文です。十文字以上あります。");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledWith("新しい本文です。十文字以上あります。");
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("Enter では保存せずに改行し、Cmd + Enter で保存する", async () => {
    const { onSave, user } = renderContent();
    const textarea = await startEdit(user);
    await user.clear(textarea);
    // Enter を押す時点で 10 文字以上にしておく（10 文字未満だと、入力エラーで保存されないだけになり確かめられない）
    const firstParagraph = "一段落目の文章です。十文字以上あります。";
    await user.type(textarea, `${firstParagraph}{Enter}`);
    expect(onSave).not.toHaveBeenCalled();
    await user.type(textarea, "二段落目です。");
    expect(textarea).toHaveValue(`${firstParagraph}\n二段落目です。`);

    await user.keyboard("{Meta>}{Enter}{/Meta}");
    expect(onSave).toHaveBeenCalledWith(`${firstParagraph}\n二段落目です。`);
  });

  it("Cancel を押すと、入力内容を捨てて表示に戻る", async () => {
    const { onSave, user } = renderContent();
    const textarea = await startEdit(user);
    await user.type(textarea, "書きかけ");
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText(CONTENT)).toBeInTheDocument();
  });

  describe("文字数の制約（10〜2000 文字）", () => {
    it("9 文字にすると、エラーを出して Save を押せなくする", async () => {
      const { user } = renderContent();
      const textarea = await startEdit(user);
      await user.clear(textarea);
      await user.type(textarea, "あ".repeat(9));
      expect(screen.getByRole("alert")).toHaveTextContent(
        "本文は10文字以上で入力してください（現在9文字）",
      );
      expect(textarea).toBeInvalid();
      expect(textarea).toHaveAccessibleDescription(
        "本文は10文字以上で入力してください（現在9文字）",
      );
      expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    });

    it("2001 文字にすると、エラーを出して Save を押せなくする", async () => {
      const { user } = renderContent();
      const textarea = await startEdit(user);
      await user.clear(textarea);
      // 2001 文字を 1 文字ずつ打つと遅いので、貼り付けで入れる
      await user.click(textarea);
      await user.paste("あ".repeat(2001));
      expect(screen.getByRole("alert")).toHaveTextContent(
        "本文は2000文字以内で入力してください（現在2001文字）",
      );
      expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    });

    it("10 文字なら、エラーを出さずに保存できる", async () => {
      const { onSave, user } = renderContent();
      const textarea = await startEdit(user);
      await user.clear(textarea);
      await user.type(textarea, "あ".repeat(10));
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Save" }));
      expect(onSave).toHaveBeenCalledWith("あ".repeat(10));
    });
  });

  it("保存に失敗すると、入力内容を残したまま編集を続け、エラーを出す", async () => {
    const { onSave, user } = renderContent();
    onSave.mockRejectedValueOnce(new Error("500"));
    const textarea = await startEdit(user);
    await user.clear(textarea);
    await user.type(textarea, "新しい本文です。十文字以上あります。");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "保存に失敗しました。もう一度お試しください。",
    );
    expect(textarea).toHaveValue("新しい本文です。十文字以上あります。");
  });
});
