import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { PageTitle } from "@/app/components/organisms/PageTitle";

const renderTitle = (title = "坊ちゃん") => {
  const onSave = jest.fn<Promise<void>, [string]>().mockResolvedValue();
  const user = userEvent.setup();
  render(<PageTitle title={title} onSave={onSave} />);
  return { onSave, user };
};

/** Edit を押して、タイトルの入力欄を返す */
const startEdit = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole("button", { name: "Edit" }));
  return screen.getByRole("textbox", { name: "タイトル" });
};

describe("PageTitle", () => {
  it("タイトルを見出しとして表示する", () => {
    renderTitle();
    expect(
      screen.getByRole("heading", { name: "坊ちゃん" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("Edit を押すと、今のタイトルが入った入力欄に切り替わり、フォーカスが当たる", async () => {
    const { user } = renderTitle();
    const input = await startEdit(user);
    expect(input).toHaveValue("坊ちゃん");
    expect(input).toHaveFocus();
    expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
  });

  it("Save を押すと、前後の空白を除いたタイトルで保存し、表示に戻る", async () => {
    const { onSave, user } = renderTitle();
    const input = await startEdit(user);
    await user.clear(input);
    await user.type(input, "  新しいタイトル  ");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledWith("新しいタイトル");
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("Enter で保存する", async () => {
    const { onSave, user } = renderTitle();
    const input = await startEdit(user);
    await user.clear(input);
    await user.type(input, "新しいタイトル{Enter}");
    expect(onSave).toHaveBeenCalledWith("新しいタイトル");
  });

  it.each([
    ["Cancel を押す", "{Cancel}"],
    ["Esc を押す", "{Escape}"],
  ])("%s と、入力内容を捨てて表示に戻る", async (_label, action) => {
    const { onSave, user } = renderTitle();
    const input = await startEdit(user);
    await user.type(input, "書きかけ");
    if (action === "{Cancel}") {
      await user.click(screen.getByRole("button", { name: "Cancel" }));
    } else {
      await user.keyboard(action);
    }
    expect(onSave).not.toHaveBeenCalled();
    expect(
      screen.getByRole("heading", { name: "坊ちゃん" }),
    ).toBeInTheDocument();
  });

  describe("文字数の制約（1〜50 文字）", () => {
    it("空にすると、エラーを出して Save を押せなくする", async () => {
      const { user } = renderTitle();
      const input = await startEdit(user);
      await user.clear(input);
      expect(screen.getByRole("alert")).toHaveTextContent(
        "タイトルを入力してください",
      );
      expect(input).toBeInvalid();
      expect(input).toHaveAccessibleDescription("タイトルを入力してください");
      expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
    });

    it("51 文字にすると、エラーを出して Save を押せなくする。Enter でも保存しない", async () => {
      const { onSave, user } = renderTitle();
      const input = await startEdit(user);
      await user.clear(input);
      await user.type(input, `${"あ".repeat(51)}{Enter}`);
      expect(screen.getByRole("alert")).toHaveTextContent(
        "タイトルは50文字以内で入力してください（現在51文字）",
      );
      expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
      expect(onSave).not.toHaveBeenCalled();
    });

    it("50 文字なら、エラーを出さずに保存できる", async () => {
      const { onSave, user } = renderTitle();
      const input = await startEdit(user);
      await user.clear(input);
      await user.type(input, "あ".repeat(50));
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      expect(input).toBeValid();
      await user.click(screen.getByRole("button", { name: "Save" }));
      expect(onSave).toHaveBeenCalledWith("あ".repeat(50));
    });
  });

  describe("保存中・保存の失敗", () => {
    it("保存中は Save を押せない", async () => {
      const { onSave, user } = renderTitle();
      let finishSave = () => {};
      onSave.mockImplementationOnce(() => {
        return new Promise<void>((resolve) => {
          finishSave = resolve;
        });
      });
      await startEdit(user);
      await user.click(screen.getByRole("button", { name: "Save" }));
      expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
      finishSave();
      expect(
        await screen.findByRole("heading", { name: "坊ちゃん" }),
      ).toBeInTheDocument();
    });

    it("失敗すると、入力内容を残したまま編集を続け、エラーを出す", async () => {
      const { onSave, user } = renderTitle();
      onSave.mockRejectedValueOnce(new Error("500"));
      const input = await startEdit(user);
      await user.clear(input);
      await user.type(input, "新しいタイトル");
      await user.click(screen.getByRole("button", { name: "Save" }));
      expect(await screen.findByRole("alert")).toHaveTextContent(
        "保存に失敗しました。もう一度お試しください。",
      );
      expect(input).toHaveValue("新しいタイトル");
      expect(input).toHaveAccessibleDescription(
        "保存に失敗しました。もう一度お試しください。",
      );
    });
  });
});
