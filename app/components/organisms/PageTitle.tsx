"use client";

import type { FocusEvent } from "react";

import { ErrorMessage } from "@/app/components/atoms/ErrorMessage";
import { TextInput } from "@/app/components/atoms/TextInput";
import { CancelSaveButtons } from "@/app/components/molecules/CancelSaveButtons";
import { EditButton } from "@/app/components/molecules/EditButton";
import { useEditableField } from "@/app/hooks/useEditableField";
import { validateTitle } from "@/app/lib/validation";

const ERROR_ID = "page-title-error";

// 表示時と編集時で文字の位置がずれないよう、同じ高さ・余白・枠線幅にそろえる
const BOX_CLASS_NAME =
  "h-10 min-w-0 flex-1 rounded border px-7.5 text-title font-bold max-lg:w-full max-lg:px-5";

// 1024px 未満では Edit / Cancel / Save ボタンを入力欄の下（右寄せ）に移す
const ROW_CLASS_NAME =
  "flex items-center gap-5 max-lg:flex-col max-lg:items-end max-lg:gap-2.5";

const trim = (value: string) => {
  return value.trim();
};

const moveCaretToEnd = (e: FocusEvent<HTMLInputElement>) => {
  const end = e.currentTarget.value.length;
  e.currentTarget.setSelectionRange(end, end);
};

type PageTitleProps = {
  onSave: (title: string) => Promise<void>;
  title: string;
};

/**
 * ページタイトルの表示と編集。
 * 別のページに切り替えたときに編集状態をリセットするため、呼び出し側で key にページ ID を渡すこと。
 */
export const PageTitle = ({ onSave, title }: PageTitleProps) => {
  const {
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
  } = useEditableField({
    normalize: trim,
    onSave,
    submitKey: "enter",
    validate: validateTitle,
    value: title,
  });

  if (!isEditing) {
    return (
      <div className={ROW_CLASS_NAME}>
        <h2
          className={`${BOX_CLASS_NAME} truncate border-transparent leading-[38px]`}
        >
          {title}
        </h2>
        <EditButton onClick={handleStartEdit} />
      </div>
    );
  }

  return (
    <div className={ROW_CLASS_NAME}>
      {/* エラー文は PC ではレイアウトを押し下げないよう入力欄の下に重ね、1024px 未満では入力欄の下に流し込む */}
      <div className="relative flex min-w-0 flex-1 max-lg:w-full max-lg:flex-col">
        <TextInput
          aria-label="タイトル"
          aria-describedby={errorMessage ? ERROR_ID : undefined}
          isInvalid={isInvalid}
          value={draft}
          onChange={handleChange}
          onFocus={moveCaretToEnd}
          onKeyDown={handleKeyDown}
          autoFocus
          className={BOX_CLASS_NAME}
        />
        {errorMessage && (
          <ErrorMessage
            id={ERROR_ID}
            message={errorMessage}
            className="mt-0.5 px-7.5 lg:absolute lg:top-full lg:left-0 max-lg:px-5"
          />
        )}
      </div>
      <CancelSaveButtons
        isSaveDisabled={isInvalid || isSaving}
        onCancel={handleCancel}
        onSave={() => {
          void handleSave();
        }}
      />
    </div>
  );
};
