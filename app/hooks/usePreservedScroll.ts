import type { UIEvent } from "react";
import { useCallback, useRef } from "react";

/**
 * 表示用の要素と編集用の要素を切り替えても、スクロール位置を引き継ぐためのフック。
 * - handleScroll: 両方の要素の onScroll に渡す
 * - restoreScroll: 表示用の要素の ref に渡す
 * - focusAndRestoreScroll: 編集用の要素の ref に渡す（先頭にカーソルを置いてフォーカスする）
 *
 * ref 用の関数は useCallback で固定している。描画のたびに作り直すと、毎回スクロール位置が戻されるため。
 */
export const usePreservedScroll = () => {
  const scrollTopRef = useRef(0);

  const handleScroll = (e: UIEvent<HTMLElement>) => {
    scrollTopRef.current = e.currentTarget.scrollTop;
  };

  const restoreScroll = useCallback((el: HTMLElement | null) => {
    if (el) {
      el.scrollTop = scrollTopRef.current;
    }
  }, []);

  const focusAndRestoreScroll = useCallback(
    (el: HTMLInputElement | HTMLTextAreaElement | null) => {
      if (!el) {
        return;
      }
      el.focus({ preventScroll: true });
      el.setSelectionRange(0, 0);
      el.scrollTop = scrollTopRef.current;
    },
    [],
  );

  return { focusAndRestoreScroll, handleScroll, restoreScroll };
};
