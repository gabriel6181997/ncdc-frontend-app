import { expect, openSidebar, pageView, test, uniqueTitle } from "./fixtures";

// 本文の枠の中でスクロールするのは PC の表示だけ（1024px 未満ではページ全体がスクロールする）
test.skip(({ isMobile }) => {
  return isMobile;
}, "PC の表示だけで確かめる");

/** 枠からはみ出す長さの本文（2000 文字以内） */
const LONG_BODY = Array.from({ length: 80 }, (_, i) => {
  return `${i + 1} 段落目です。`;
}).join("\n\n");

test("本文の表示と編集を切り替えても、スクロール位置を引き継ぐ", async ({
  contents,
  page,
}) => {
  const title = uniqueTitle("スクロール");
  await contents.create({ title, body: LONG_BODY });
  await page.goto("/");
  const sidebar = await openSidebar(page, false);
  await sidebar.getByRole("button", { name: title }).click();
  const { body, contentEditButton, heading, main } = pageView(page);
  await expect(heading).toHaveText(title);

  // 表示中の本文をスクロールする
  await body.hover();
  await page.mouse.wheel(0, 600);
  await expect
    .poll(() => {
      return body.evaluate((el) => {
        return el.scrollTop;
      });
    })
    .toBeGreaterThan(300);
  const scrollTop = await body.evaluate((el) => {
    return el.scrollTop;
  });

  // 編集に切り替えても、同じ位置が見えている
  await contentEditButton.click();
  const textarea = main.getByRole("textbox", { name: "本文" });
  await expect(textarea).toBeFocused();
  await expect
    .poll(() => {
      return textarea.evaluate((el) => {
        return el.scrollTop;
      });
    })
    .toBeCloseTo(scrollTop, -1);

  // 取り消して表示に戻っても、同じ位置が見えている
  await main.getByRole("button", { name: "Cancel" }).click();
  await expect
    .poll(() => {
      return body.evaluate((el) => {
        return el.scrollTop;
      });
    })
    .toBeCloseTo(scrollTop, -1);
});
