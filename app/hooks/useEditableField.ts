import type { ChangeEvent, KeyboardEvent } from "react";
import { useState } from "react";

type UseEditableFieldOptions = {
  /** 保存前に値を整える（例：前後の空白を取り除く） */
  normalize?: (value: string) => string;
  /** 保存処理。失敗したときは例外を投げると、編集を続けたままエラーを表示する */
  onSave: (value: string) => Promise<void>;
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
 * 保存に成功したら表示に戻り、失敗したら入力内容を残したまま編集を続ける。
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
  const [isSaving, setIsSaving] = useState(false);
  const [saveErrorMessage, setSaveErrorMessage] = useState<string | null>(null);

  const validationErrorMessage = validate(draft);
  const isInvalid = validationErrorMessage !== null;
  // 入力内容の誤りを優先して表示し、なければ保存の失敗を表示する
  const errorMessage = validationErrorMessage ?? saveErrorMessage;

  const handleStartEdit = () => {
    setDraft(value);
    setSaveErrorMessage(null);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setDraft(value);
    setSaveErrorMessage(null);
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (isInvalid || isSaving) {
      return;
    }
    setIsSaving(true);
    setSaveErrorMessage(null);
    try {
      await onSave(normalize ? normalize(draft) : draft);
      setIsEditing(false);
    } catch {
      setSaveErrorMessage("保存に失敗しました。もう一度お試しください。");
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setDraft(e.target.value);
    setSaveErrorMessage(null);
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
      void handleSave();
    } else if (e.metaKey || e.ctrlKey) {
      e.preventDefault();
      void handleSave();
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
    isSaving,
  };
};
