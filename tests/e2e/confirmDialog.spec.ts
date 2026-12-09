import { expect, openSidebar, test, uniqueTitle } from "./fixtures";

test("削除の確認ダイアログは Cancel にフォーカスが当たり、Enter・Esc では削除しない", async ({
  contents,
  isMobile,
  page,
}) => {
  const title = uniqueTitle("確認ダイアログ");
  const created = await contents.create({
    title,
    body: "削除の確認ダイアログを確かめるためのページです。",
  });
  await page.goto("/");
  const dialog = page.getByRole("dialog", { name: "ページの削除" });

  // 編集を始めて、ゴミ箱からダイアログを開く
  const sidebar = await openSidebar(page, isMobile);
  await sidebar.getByRole("button", { name: "Edit" }).click();
  const trashButton = sidebar.getByRole("button", {
    name: `「${title}」を削除`,
  });

  // 開いたときは Cancel にフォーカスが当たる（ブラウザの <dialog> の動き。jsdom では確かめられない）
  await trashButton.click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Cancel" })).toBeFocused();

  // そのまま Enter を押しても、Cancel が押されるだけで削除しない
  await page.keyboard.press("Enter");
  await expect(dialog).toBeHidden();
  expect(await contents.find(created.id)).not.toBeNull();

  // 閉じたあとも編集中のままなので、もう一度ゴミ箱を押せる。Esc でも閉じるだけで削除しない
  await trashButton.click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  expect(await contents.find(created.id)).not.toBeNull();
});
