// toBeInTheDocument() など、DOM の状態を確かめるマッチャーを使えるようにする
import "@testing-library/jest-dom";

// jsdom は <dialog> の showModal() / close() に対応していないため、開閉の状態（open）だけを切り替える代わりを用意する。
// 背景の操作を止める・フォーカスを閉じ込めるといったブラウザの動きは再現しないので、それらは E2E テストで確かめる。
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal(
    this: HTMLDialogElement,
  ) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
}
