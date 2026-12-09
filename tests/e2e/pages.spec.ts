import {
  closeSidebar,
  CONTENT_LIST_URL,
  expect,
  openSidebar,
  pageView,
  test,
  uniqueTitle,
} from "./fixtures";

test("ページを追加して、タイトルと本文を保存すると、再読み込みしても残る。削除すると消える", async ({
  contents,
  isMobile,
  page,
}) => {
  const { body, contentEditButton, heading, main, titleEditButton } =
    pageView(page);
  await page.goto("/");

  // --- 追加 ---
  let sidebar = await openSidebar(page, isMobile);
  await sidebar.getByRole("button", { name: "Edit" }).click();
  const createResponse = page.waitForResponse((response) => {
    return (
      response.request().method() === "POST" &&
      response.url() === CONTENT_LIST_URL
    );
  });
  await sidebar.getByRole("button", { name: "New page" }).click();
  const created = (await (await createResponse).json()) as { id: number };
  contents.track(created.id);
  await sidebar.getByRole("button", { name: "Done" }).click();
  await closeSidebar(page, isMobile);
  await expect(heading).toHaveText("新しいページ");

  // --- タイトルを保存（Enter） ---
  const title = uniqueTitle("ページ操作");
  await titleEditButton.click();
  const titleInput = main.getByRole("textbox", { name: "タイトル" });
  await titleInput.fill(title);
  await titleInput.press("Enter");
  await expect(heading).toHaveText(title);

  // --- 本文を保存（Save ボタン） ---
  const text = "E2E テストで保存した本文です。\n\n二段落目です。";
  await contentEditButton.click();
  await main.getByRole("textbox", { name: "本文" }).fill(text);
  await main.getByRole("button", { name: "Save" }).click();
  await expect(body).toContainText("二段落目です。");

  // --- 再読み込みしても残っている（DB に保存されている） ---
  await page.reload();
  sidebar = await openSidebar(page, isMobile);
  await sidebar.getByRole("button", { name: title }).click();
  await expect(heading).toHaveText(title);
  await expect(body).toContainText("E2E テストで保存した本文です。");
  expect(await contents.find(created.id)).toMatchObject({ title, body: text });

  // --- 削除（確認ダイアログで Delete） ---
  sidebar = await openSidebar(page, isMobile);
  await sidebar.getByRole("button", { name: "Edit" }).click();
  await sidebar.getByRole("button", { name: `「${title}」を削除` }).click();
  await page
    .getByRole("dialog", { name: "ページの削除" })
    .getByRole("button", { name: "Delete" })
    .click();
  await expect(sidebar.getByRole("button", { name: title })).toHaveCount(0);

  // --- 再読み込みしても消えている（DB から消えている） ---
  await page.reload();
  sidebar = await openSidebar(page, isMobile);
  await expect(sidebar.getByRole("listitem").first()).toBeVisible();
  await expect(sidebar.getByRole("button", { name: title })).toHaveCount(0);
  expect(await contents.find(created.id)).toBeNull();
});
