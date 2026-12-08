"use client";

import type { FocusEvent, KeyboardEvent } from "react";
import { useState } from "react";

import { EditButton } from "@/app/components/EditButton";
import { IconButton } from "@/app/components/IconButton";
import { validateTitle } from "@/app/lib/validation";

const ERROR_ID = "page-title-error";

type PageTitleProps = {
  onSave: (title: string) => void;
  title: string;
};

/**
 * ページタイトルの表示と編集。
 * 別のページに切り替えたときに編集状態をリセットするため、呼び出し側で key にページ ID を渡すこと。
 */
export const PageTitle = ({ onSave, title }: PageTitleProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(title);

  const errorMessage = validateTitle(draft);
  const isSaveDisabled = errorMessage !== null;

  const handleStartEdit = () => {
    setDraft(title);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setDraft(title);
    setIsEditing(false);
  };

  const handleSave = () => {
    if (isSaveDisabled) {
      return;
    }
    onSave(draft.trim());
    setIsEditing(false);
  };

  const handleFocus = (e: FocusEvent<HTMLInputElement>) => {
    const end = e.currentTarget.value.length;
    e.currentTarget.setSelectionRange(end, end);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // 日本語入力の変換確定の Enter では保存しない
    if (e.nativeEvent.isComposing) {
      return;
    }
    if (e.key === "Enter") {
      handleSave();
    } else if (e.key === "Escape") {
      handleCancel();
    }
  };

  // 表示時と編集時で文字の位置がずれないよう、同じ高さ・余白・枠線幅にそろえる
  const boxClassName =
    "h-10 min-w-0 flex-1 rounded border px-7.5 text-title font-bold";

  return (
    <div className="flex items-center gap-5">
      {isEditing ? (
        <>
          {/* エラー文はレイアウトを押し下げないよう、入力欄の下に重ねて表示する */}
          <div className="relative flex min-w-0 flex-1">
            <input
              type="text"
              aria-label="タイトル"
              aria-invalid={isSaveDisabled}
              aria-describedby={isSaveDisabled ? ERROR_ID : undefined}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
              }}
              onFocus={handleFocus}
              onKeyDown={handleKeyDown}
              autoFocus
              className={`${boxClassName} bg-white outline-none ${
                isSaveDisabled ? "border-error" : "border-brand"
              }`}
            />
            {errorMessage && (
              <p
                id={ERROR_ID}
                role="alert"
                className="absolute top-full left-0 mt-0.5 px-7.5 text-caption text-error"
              >
                {errorMessage}
              </p>
            )}
          </div>
          <div className="flex shrink-0 gap-2.5">
            <IconButton
              icon="/icon/cancel.svg"
              label="Cancel"
              onClick={handleCancel}
              size="small"
              variant="normal"
            />
            <IconButton
              disabled={isSaveDisabled}
              icon="/icon/save.svg"
              label="Save"
              onClick={handleSave}
              size="small"
            />
          </div>
        </>
      ) : (
        <>
          <h2
            className={`${boxClassName} truncate border-transparent leading-[38px]`}
          >
            {title}
          </h2>
          <EditButton onClick={handleStartEdit} />
        </>
      )}
    </div>
  );
};
