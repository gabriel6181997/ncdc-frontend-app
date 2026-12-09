import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ConfirmDialog } from "@/app/components/molecules/ConfirmDialog";

const renderDialog = () => {
  const onCancel = jest.fn();
  const onConfirm = jest.fn();
  const user = userEvent.setup();
  render(
    <ConfirmDialog
      title="ページの削除"
      message="「坊ちゃん」を削除しますか？削除したページは元に戻せません。"
      confirmIcon="/icon/delete.svg"
      confirmLabel="Delete"
      onCancel={onCancel}
      onConfirm={onConfirm}
    />,
  );
  return { onCancel, onConfirm, user };
};

describe("ConfirmDialog", () => {
  it("描画すると、モーダルとして開く", () => {
    renderDialog();
    expect(screen.getByRole("dialog")).toHaveAttribute("open");
  });

  it("タイトルをダイアログの名前に、文言を説明にして、読み上げで伝わるようにする", () => {
    renderDialog();
    const dialog = screen.getByRole("dialog", { name: "ページの削除" });
    expect(dialog).toHaveAccessibleDescription(
      "「坊ちゃん」を削除しますか？削除したページは元に戻せません。",
    );
  });

  it("確定ボタンを押すと onConfirm を呼ぶ", async () => {
    const { onCancel, onConfirm, user } = renderDialog();
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it("Cancel を押すと onCancel を呼ぶ", async () => {
    const { onCancel, onConfirm, user } = renderDialog();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("Esc（ブラウザが送る cancel イベント）では onCancel を呼び、ブラウザが勝手に閉じるのを止める", () => {
    const { onCancel, onConfirm } = renderDialog();
    const cancelEvent = new Event("cancel", { cancelable: true });
    fireEvent(screen.getByRole("dialog"), cancelEvent);
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
    expect(cancelEvent.defaultPrevented).toBe(true);
    expect(screen.getByRole("dialog")).toHaveAttribute("open");
  });
});
