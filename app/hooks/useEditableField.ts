import type { ChangeEvent, KeyboardEvent } from "react";
import { useState } from "react";

type UseEditableFieldOptions = {
  /** 保存前に値を整える（例：前後の空白を取り除く） */
  normalize?: (value: string) => string;
  onSave: (value: string) => void;
  /**
   * 保存に使うキー。
   * - "enter": Enter で保存（1 行の入力欄）
   * - "modEnter": Cmd / Ctrl + Enter で保存（Enter は改行に使う複数行の入力欄）
   */
  submitKey: "enter" | "modEnter";
  /** 問題がなければ null、あればエラーメッセージを返す */
  validate: (value: string) => string | null;
  value: string;
};

/**
 * 「表示 ⇄ 編集」を切り替える入力欄の状態と操作をまとめたフック。
 * Esc で取り消し、submitKey で保存する。日本語入力の変換確定中のキー操作は無視する。
 */
export const useEditableField = ({
  normalize,
  onSave,
  submitKey,
  validate,
  value,
}: UseEditableFieldOptions) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  const errorMessage = validate(draft);
  const isInvalid = errorMessage !== null;

  const handleStartEdit = () => {
    setDraft(value);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setDraft(value);
    setIsEditing(false);
  };

  const handleSave = () => {
    if (isInvalid) {
      return;
    }
    onSave(normalize ? normalize(draft) : draft);
    setIsEditing(false);
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setDraft(e.target.value);
  };

  const handleKeyDown = (
    e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    if (e.nativeEvent.isComposing) {
      return;
    }
    if (e.key === "Escape") {
      handleCancel();
      return;
    }
    if (e.key !== "Enter") {
      return;
    }
    if (submitKey === "enter") {
      handleSave();
    } else if (e.metaKey || e.ctrlKey) {
      e.preventDefault();
      handleSave();
    }
  };

  return {
    draft,
    errorMessage,
    handleCancel,
    handleChange,
    handleKeyDown,
    handleSave,
    handleStartEdit,
    isEditing,
    isInvalid,
  };
};
