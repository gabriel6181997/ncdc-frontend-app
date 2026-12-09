import { act, renderHook, waitFor } from "@testing-library/react";
import type { ChangeEvent, KeyboardEvent } from "react";

import { useEditableField } from "@/app/hooks/useEditableField";

type FieldElement = HTMLInputElement | HTMLTextAreaElement;

const REQUIRED_MESSAGE = "入力してください";
const SAVE_FAILED_MESSAGE = "保存に失敗しました。もう一度お試しください。";

/** テスト用の入力チェック：空なら エラー（本物の文字数ルールはユニットテストで確かめている） */
const validateRequired = (value: string) => {
  return value === "" ? REQUIRED_MESSAGE : null;
};

/** 入力欄の onChange に渡るイベント */
const changeEvent = (value: string) => {
  return { target: { value } } as ChangeEvent<FieldElement>;
};

/** 入力欄の onKeyDown に渡るイベント。preventDefault が呼ばれたかを確かめられるようにする */
const keyEvent = (
  key: string,
  options: { ctrlKey?: boolean; isComposing?: boolean; metaKey?: boolean } = {},
) => {
  return {
    key,
    ctrlKey: options.ctrlKey ?? false,
    metaKey: options.metaKey ?? false,
    nativeEvent: { isComposing: options.isComposing ?? false },
    preventDefault: jest.fn(),
  } as unknown as KeyboardEvent<FieldElement> & {
    preventDefault: jest.Mock;
  };
};

type Options = Partial<Parameters<typeof useEditableField>[0]>;

/** フックを描画する。onSave は既定で成功する */
const renderField = (options: Options = {}) => {
  const onSave = jest.fn<Promise<void>, [string]>().mockResolvedValue();
  const view = renderHook(
    (props: Options) => {
      return useEditableField({
        onSave,
        submitKey: "enter",
        validate: validateRequired,
        value: "元のタイトル",
        ...props,
      });
    },
    { initialProps: options },
  );
  return { ...view, onSave };
};

/** 編集を始めて、入力欄の値を変える */
const startEditAndType = (
  result: ReturnType<typeof renderField>["result"],
  value: string,
) => {
  act(() => {
    result.current.handleStartEdit();
  });
  act(() => {
    result.current.handleChange(changeEvent(value));
  });
};

describe("useEditableField", () => {
  describe("表示と編集の切り替え", () => {
    it("最初は表示の状態で、入力欄には今の値が入っている", () => {
      const { result } = renderField();
      expect(result.current.isEditing).toBe(false);
      expect(result.current.draft).toBe("元のタイトル");
    });

    it("編集を始めると、その時点の値が入力欄に入る", () => {
      const { rerender, result } = renderField();
      // 表示中に値が変わってから編集を始めても、新しい値が入る
      rerender({ value: "更新後のタイトル" });
      act(() => {
        result.current.handleStartEdit();
      });
      expect(result.current.isEditing).toBe(true);
      expect(result.current.draft).toBe("更新後のタイトル");
    });

    it("取り消すと、入力内容を捨てて表示に戻る", () => {
      const { onSave, result } = renderField();
      startEditAndType(result, "書きかけ");
      act(() => {
        result.current.handleCancel();
      });
      expect(result.current.isEditing).toBe(false);
      expect(result.current.draft).toBe("元のタイトル");
      expect(onSave).not.toHaveBeenCalled();
    });
  });

  describe("入力内容のチェック", () => {
    it("問題がなければエラーは無い", () => {
      const { result } = renderField();
      startEditAndType(result, "新しいタイトル");
      expect(result.current.errorMessage).toBeNull();
      expect(result.current.isInvalid).toBe(false);
    });

    it("問題があればエラーを返し、保存しない", async () => {
      const { onSave, result } = renderField();
      startEditAndType(result, "");
      expect(result.current.errorMessage).toBe(REQUIRED_MESSAGE);
      expect(result.current.isInvalid).toBe(true);

      await act(async () => {
        await result.current.handleSave();
      });
      expect(onSave).not.toHaveBeenCalled();
      expect(result.current.isEditing).toBe(true);
    });
  });

  describe("保存", () => {
    it("成功すると、入力した値で onSave を呼んで表示に戻る", async () => {
      const { onSave, result } = renderField();
      startEditAndType(result, "新しいタイトル");
      await act(async () => {
        await result.current.handleSave();
      });
      expect(onSave).toHaveBeenCalledWith("新しいタイトル");
      expect(result.current.isEditing).toBe(false);
    });

    it("normalize があれば、整えた値で保存する", async () => {
      const { onSave, result } = renderField({
        normalize: (value) => {
          return value.trim();
        },
      });
      startEditAndType(result, "  前後に空白  ");
      await act(async () => {
        await result.current.handleSave();
      });
      expect(onSave).toHaveBeenCalledWith("前後に空白");
    });

    it("失敗すると、入力内容を残したまま編集を続け、エラーを出す", async () => {
      const { onSave, result } = renderField();
      onSave.mockRejectedValueOnce(new Error("500"));
      startEditAndType(result, "新しいタイトル");
      await act(async () => {
        await result.current.handleSave();
      });
      expect(result.current.isEditing).toBe(true);
      expect(result.current.draft).toBe("新しいタイトル");
      expect(result.current.errorMessage).toBe(SAVE_FAILED_MESSAGE);
    });

    it("保存の失敗のエラーは、入力し直すと消える", async () => {
      const { onSave, result } = renderField();
      onSave.mockRejectedValueOnce(new Error("500"));
      startEditAndType(result, "新しいタイトル");
      await act(async () => {
        await result.current.handleSave();
      });
      act(() => {
        result.current.handleChange(changeEvent("直したタイトル"));
      });
      expect(result.current.errorMessage).toBeNull();
    });

    it("入力内容のエラーは、保存の失敗のエラーより優先して出す", async () => {
      const { onSave, result } = renderField();
      onSave.mockRejectedValueOnce(new Error("500"));
      startEditAndType(result, "新しいタイトル");
      await act(async () => {
        await result.current.handleSave();
      });
      act(() => {
        result.current.handleChange(changeEvent(""));
      });
      expect(result.current.errorMessage).toBe(REQUIRED_MESSAGE);
    });

    it("保存中は isSaving が true になり、もう一度保存しようとしても onSave を呼ばない", async () => {
      const { onSave, result } = renderField();
      let finishSave = () => {};
      onSave.mockImplementationOnce(() => {
        return new Promise<void>((resolve) => {
          finishSave = resolve;
        });
      });
      startEditAndType(result, "新しいタイトル");

      act(() => {
        void result.current.handleSave();
      });
      expect(result.current.isSaving).toBe(true);

      await act(async () => {
        await result.current.handleSave();
      });
      expect(onSave).toHaveBeenCalledTimes(1);

      await act(async () => {
        finishSave();
      });
      expect(result.current.isSaving).toBe(false);
      expect(result.current.isEditing).toBe(false);
    });
  });

  describe("キー操作", () => {
    it("Esc で取り消す", () => {
      const { result } = renderField();
      startEditAndType(result, "書きかけ");
      act(() => {
        result.current.handleKeyDown(keyEvent("Escape"));
      });
      expect(result.current.isEditing).toBe(false);
      expect(result.current.draft).toBe("元のタイトル");
    });

    it("submitKey が enter なら、Enter で保存する", async () => {
      const { onSave, result } = renderField({ submitKey: "enter" });
      startEditAndType(result, "新しいタイトル");
      act(() => {
        result.current.handleKeyDown(keyEvent("Enter"));
      });
      await waitFor(() => {
        expect(result.current.isEditing).toBe(false);
      });
      expect(onSave).toHaveBeenCalledWith("新しいタイトル");
    });

    it("submitKey が modEnter なら、Enter だけでは保存しない（改行に使う）", () => {
      const { onSave, result } = renderField({ submitKey: "modEnter" });
      startEditAndType(result, "本文");
      const event = keyEvent("Enter");
      act(() => {
        result.current.handleKeyDown(event);
      });
      expect(onSave).not.toHaveBeenCalled();
      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(result.current.isEditing).toBe(true);
    });

    it.each([
      ["Cmd + Enter", { metaKey: true }],
      ["Ctrl + Enter", { ctrlKey: true }],
    ])(
      "submitKey が modEnter なら、%s で保存し、改行は入れない",
      async (_label, modifier) => {
        const { onSave, result } = renderField({ submitKey: "modEnter" });
        startEditAndType(result, "本文");
        const event = keyEvent("Enter", modifier);
        act(() => {
          result.current.handleKeyDown(event);
        });
        await waitFor(() => {
          expect(result.current.isEditing).toBe(false);
        });
        expect(onSave).toHaveBeenCalledWith("本文");
        expect(event.preventDefault).toHaveBeenCalled();
      },
    );

    it.each([["Enter"], ["Escape"]])(
      "日本語の変換中の %s は無視する（変換の確定に使うため）",
      (key) => {
        const { onSave, result } = renderField();
        startEditAndType(result, "にほんご");
        act(() => {
          result.current.handleKeyDown(keyEvent(key, { isComposing: true }));
        });
        expect(onSave).not.toHaveBeenCalled();
        expect(result.current.isEditing).toBe(true);
        expect(result.current.draft).toBe("にほんご");
      },
    );

    it("Enter・Esc 以外のキーでは何もしない", () => {
      const { onSave, result } = renderField();
      startEditAndType(result, "新しいタイトル");
      act(() => {
        result.current.handleKeyDown(keyEvent("a"));
      });
      expect(onSave).not.toHaveBeenCalled();
      expect(result.current.isEditing).toBe(true);
    });
  });
});
