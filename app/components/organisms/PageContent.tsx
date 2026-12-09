"use client";

import { ErrorMessage } from "@/app/components/atoms/ErrorMessage";
import { TextArea } from "@/app/components/atoms/TextArea";
import { CancelSaveButtons } from "@/app/components/molecules/CancelSaveButtons";
import { EditButton } from "@/app/components/molecules/EditButton";
import { useEditableField } from "@/app/hooks/useEditableField";
import { usePreservedScroll } from "@/app/hooks/usePreservedScroll";
import { validateContent } from "@/app/lib/validation";

const ERROR_ID = "page-content-error";

// 表示時と編集時で文字の位置・折り返しが変わらないよう、同じ余白・枠線幅・行の高さにそろえる
const BOX_CLASS_NAME =
  "h-full min-w-0 flex-1 overflow-y-auto rounded-lg border bg-white p-7.5 text-body whitespace-pre-wrap break-words";

type PageContentProps = {
  content: string;
  onSave: (content: string) => void;
};

/**
 * ページ本文の表示と編集。
 * 別のページに切り替えたときに編集状態をリセットするため、呼び出し側で key にページ ID を渡すこと。
 */
export const PageContent = ({ content, onSave }: PageContentProps) => {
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
  } = useEditableField({
    onSave,
    submitKey: "modEnter",
    validate: validateContent,
    value: content,
  });
  const { focusAndRestoreScroll, handleScroll, restoreScroll } =
    usePreservedScroll();

  if (!isEditing) {
    return (
      <div className="flex min-h-0 flex-1 items-start gap-5">
        <article
          ref={restoreScroll}
          onScroll={handleScroll}
          className={`${BOX_CLASS_NAME} border-transparent`}
        >
          {content}
        </article>
        <EditButton onClick={handleStartEdit} />
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 items-start gap-5">
      {/* エラー文はレイアウトを押し下げないよう、入力欄の下（カードの余白部分）に重ねて表示する */}
      <div className="relative flex h-full min-w-0 flex-1">
        <TextArea
          ref={focusAndRestoreScroll}
          aria-label="本文"
          aria-describedby={isInvalid ? ERROR_ID : undefined}
          isInvalid={isInvalid}
          value={draft}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onScroll={handleScroll}
          placeholder="本文を入力してください"
          className={BOX_CLASS_NAME}
        />
        {errorMessage && (
          <ErrorMessage
            id={ERROR_ID}
            message={errorMessage}
            className="absolute top-full left-0 mt-0.5 px-7.5"
          />
        )}
      </div>
      <CancelSaveButtons
        isSaveDisabled={isInvalid}
        onCancel={handleCancel}
        onSave={handleSave}
      />
    </div>
  );
};
