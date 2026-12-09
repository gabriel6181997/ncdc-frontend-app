"use client";

import { useId } from "react";

import { IconButton } from "@/app/components/atoms/IconButton";

type ConfirmDialogProps = {
  confirmIcon: string;
  confirmLabel: string;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
  title: string;
};

/** 描画されたらすぐにモーダルとして開く（背景の操作を止め、フォーカスをダイアログ内に閉じ込める） */
const openAsModal = (dialog: HTMLDialogElement | null) => {
  if (dialog && !dialog.open) {
    dialog.showModal();
  }
};

/**
 * 操作の前に確認するダイアログ。
 * 開いている間だけ描画すること（描画と同時に開き、取り除くと閉じる）。
 * Cancel ボタンと Esc キーでは onCancel を呼ぶ。開いたときは Cancel ボタンにフォーカスが当たる。
 */
export const ConfirmDialog = ({
  confirmIcon,
  confirmLabel,
  message,
  onCancel,
  onConfirm,
  title,
}: ConfirmDialogProps) => {
  const titleId = useId();
  const messageId = useId();

  return (
    <dialog
      ref={openAsModal}
      aria-labelledby={titleId}
      aria-describedby={messageId}
      onCancel={(e) => {
        // Esc でブラウザが勝手に閉じるのを止め、閉じるかどうかは呼び出し側に任せる
        e.preventDefault();
        onCancel();
      }}
      className="m-auto w-[calc(100%-40px)] max-w-100 rounded-lg bg-white p-7.5 text-text-regular backdrop:bg-black/40 max-lg:p-5"
    >
      <h2 id={titleId} className="text-title font-bold">
        {title}
      </h2>
      <p id={messageId} className="mt-2.5 break-words">
        {message}
      </p>
      <div className="mt-7.5 flex justify-end gap-2.5">
        <IconButton
          icon="/icon/cancel.svg"
          label="Cancel"
          onClick={onCancel}
          size="small"
          variant="normal"
        />
        <IconButton
          icon={confirmIcon}
          label={confirmLabel}
          onClick={onConfirm}
          size="small"
        />
      </div>
    </dialog>
  );
};
