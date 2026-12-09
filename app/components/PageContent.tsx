"use client";

import type { KeyboardEvent, UIEvent } from "react";
import { useCallback, useRef, useState } from "react";

import { EditButton } from "@/app/components/EditButton";
import { IconButton } from "@/app/components/IconButton";
import { validateContent } from "@/app/lib/validation";

const ERROR_ID = "page-content-error";

type PageContentProps = {
  content: string;
  onSave: (content: string) => void;
};

/**
 * ページ本文の表示と編集。
 * 別のページに切り替えたときに編集状態をリセットするため、呼び出し側で key にページ ID を渡すこと。
 */
export const PageContent = ({ content, onSave }: PageContentProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(content);
  // 表示と編集を切り替えてもスクロール位置が飛ばないように引き継ぐ
  const scrollTopRef = useRef(0);

  const errorMessage = validateContent(draft);
  const isSaveDisabled = errorMessage !== null;

  const handleStartEdit = () => {
    setDraft(content);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setDraft(content);
    setIsEditing(false);
  };

  const handleSave = () => {
    if (isSaveDisabled) {
      return;
    }
    onSave(draft);
    setIsEditing(false);
  };

  const handleScroll = (e: UIEvent<HTMLElement>) => {
    scrollTopRef.current = e.currentTarget.scrollTop;
  };

  // ref 用の関数は描画のたびに作り直さない（作り直すと毎回スクロール位置が戻されるため）
  const handleArticleMount = useCallback((el: HTMLElement | null) => {
    if (el) {
      el.scrollTop = scrollTopRef.current;
    }
  }, []);

  const handleTextareaMount = useCallback((el: HTMLTextAreaElement | null) => {
    if (!el) {
      return;
    }
    el.focus({ preventScroll: true });
    el.setSelectionRange(0, 0);
    el.scrollTop = scrollTopRef.current;
  }, []);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.nativeEvent.isComposing) {
      return;
    }
    if (e.key === "Escape") {
      handleCancel();
    } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      // Enter は改行に使うため、保存は Cmd / Ctrl + Enter
      e.preventDefault();
      handleSave();
    }
  };

  // 表示時と編集時で文字の位置・折り返しが変わらないよう、同じ余白・枠線幅・行の高さにそろえる
  const boxClassName =
    "h-full min-w-0 flex-1 overflow-y-auto rounded-lg border bg-white p-7.5 text-body whitespace-pre-wrap break-words";

  return (
    <div className="flex min-h-0 flex-1 items-start gap-5">
      {isEditing ? (
        <>
          {/* エラー文はレイアウトを押し下げないよう、入力欄の下（カードの余白部分）に重ねて表示する */}
          <div className="relative flex h-full min-w-0 flex-1">
            <textarea
              ref={handleTextareaMount}
              aria-label="本文"
              aria-invalid={isSaveDisabled}
              aria-describedby={isSaveDisabled ? ERROR_ID : undefined}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
              }}
              onKeyDown={handleKeyDown}
              onScroll={handleScroll}
              placeholder="本文を入力してください"
              className={`${boxClassName} resize-none outline-none placeholder:text-button-normal ${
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
          <article
            ref={handleArticleMount}
            onScroll={handleScroll}
            className={`${boxClassName} border-transparent`}
          >
            {content}
          </article>
          <EditButton onClick={handleStartEdit} />
        </>
      )}
    </div>
  );
};
