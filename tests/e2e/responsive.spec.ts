import { expect, pageView, test, uniqueTitle } from "./fixtures";

test.describe("1024px 未満の表示（mobile）", () => {
  test.skip(({ isMobile }) => {
    return !isMobile;
  }, "スマホの表示だけで確かめる");

  test("メニューはハンバーガーボタンで開き、ページを選ぶ・閉じるボタン・Esc で閉じる", async ({
    contents,
    page,
  }) => {
    const title = uniqueTitle("メニュー");
    await contents.create({
      title,
      body: "スマホ表示のメニューを確かめるためのページです。",
    });
    await page.goto("/");
    const sidebar = page.getByRole("complementary");
    const openButton = page.getByRole("button", { name: "メニューを開く" });

    // 最初は閉じている
    await expect(sidebar).toBeHidden();
    await expect(openButton).toHaveAttribute("aria-expanded", "false");

    // ハンバーガーボタンで開き、ページを選ぶと閉じて本文を見せる
    await openButton.click();
    await expect(sidebar).toBeVisible();
    await expect(openButton).toHaveAttribute("aria-expanded", "true");
    await sidebar.getByRole("button", { name: title }).click();
    await expect(sidebar).toBeHidden();
    await expect(pageView(page).heading).toHaveText(title);

    // 閉じるボタンで閉じる
    await openButton.click();
    await page.getByRole("button", { name: "メニューを閉じる" }).click();
    await expect(sidebar).toBeHidden();

    // Esc で閉じる
    await openButton.click();
    await expect(sidebar).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(sidebar).toBeHidden();
  });
});

test.describe("1024px 以上の表示（desktop）", () => {
  test.skip(({ isMobile }) => {
    return isMobile;
  }, "PC の表示だけで確かめる");

  test("サイドバーは常に表示し、ハンバーガーボタンは出さない", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByRole("complementary")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "メニューを開く" }),
    ).toBeHidden();
  });
});
