import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";

import { Sidebar } from "@/app/components/organisms/Sidebar";

const MENU_ITEMS = [
  { id: "1", title: "坊ちゃん" },
  { id: "2", title: "方丈記" },
  { id: "3", title: "羅生門" },
];

type SidebarProps = ComponentProps<typeof Sidebar>;

const renderSidebar = (props: Partial<SidebarProps> = {}) => {
  const handlers = {
    onAdd: jest.fn(),
    onDelete: jest.fn(),
    onSelect: jest.fn(),
  };
  const user = userEvent.setup();
  render(
    <Sidebar menuItems={MENU_ITEMS} selectedId="2" {...handlers} {...props} />,
  );
  return { ...handlers, user };
};

const startEdit = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole("button", { name: "Edit" }));
};

describe("Sidebar", () => {
  describe("一覧", () => {
    it("全ページのタイトルを並べる", () => {
      renderSidebar();
      const items = within(screen.getByRole("list")).getAllByRole("listitem");
      expect(
        items.map((item) => {
          return item.textContent;
        }),
      ).toEqual(["坊ちゃん", "方丈記", "羅生門"]);
    });

    it("選択中のページに印（aria-current）を付ける", () => {
      renderSidebar({ selectedId: "2" });
      expect(screen.getByRole("button", { name: "方丈記" })).toHaveAttribute(
        "aria-current",
        "page",
      );
      expect(
        screen.getByRole("button", { name: "坊ちゃん" }),
      ).not.toHaveAttribute("aria-current");
    });

    it("タイトルを押すと、そのページの ID で onSelect を呼ぶ", async () => {
      const { onSelect, user } = renderSidebar();
      await user.click(screen.getByRole("button", { name: "羅生門" }));
      expect(onSelect).toHaveBeenCalledWith("3");
    });
  });

  describe("編集の開始と終了", () => {
    it("最初は Edit だけを出し、ゴミ箱・New page・Done は出さない", () => {
      renderSidebar();
      expect(screen.getByRole("button", { name: "Edit" })).toBeEnabled();
      expect(
        screen.queryByRole("button", { name: /を削除$/ }),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: "New page" }),
      ).not.toBeInTheDocument();
    });

    it("Edit を押すとゴミ箱・New page・Done を出し、Done で元に戻る", async () => {
      const { user } = renderSidebar();
      await startEdit(user);
      expect(screen.getAllByRole("button", { name: /を削除$/ })).toHaveLength(
        3,
      );
      expect(screen.getByRole("button", { name: "New page" })).toBeEnabled();

      await user.click(screen.getByRole("button", { name: "Done" }));
      expect(
        screen.queryByRole("button", { name: /を削除$/ }),
      ).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument();
    });

    it("isEditDisabled のとき（読み込み中・取得失敗）は Edit を押せない", () => {
      renderSidebar({ isEditDisabled: true });
      expect(screen.getByRole("button", { name: "Edit" })).toBeDisabled();
    });
  });

  describe("追加", () => {
    it("New page を押すと onAdd を呼ぶ", async () => {
      const { onAdd, user } = renderSidebar();
      await startEdit(user);
      await user.click(screen.getByRole("button", { name: "New page" }));
      expect(onAdd).toHaveBeenCalledTimes(1);
    });

    it("isAdding のとき（追加中）は New page を押せない", async () => {
      const { user } = renderSidebar({ isAdding: true });
      await startEdit(user);
      expect(screen.getByRole("button", { name: "New page" })).toBeDisabled();
    });
  });

  describe("削除", () => {
    it("ゴミ箱を押すと、すぐには削除せず、確認ダイアログを出す", async () => {
      const { onDelete, user } = renderSidebar();
      await startEdit(user);
      await user.click(
        screen.getByRole("button", { name: "「方丈記」を削除" }),
      );
      expect(
        screen.getByRole("dialog", { name: "ページの削除" }),
      ).toHaveAccessibleDescription(
        "「方丈記」を削除しますか？削除したページは元に戻せません。",
      );
      expect(onDelete).not.toHaveBeenCalled();
    });

    it("確認ダイアログで Delete を押すと、そのページの ID で onDelete を呼び、ダイアログを閉じる", async () => {
      const { onDelete, user } = renderSidebar();
      await startEdit(user);
      await user.click(
        screen.getByRole("button", { name: "「方丈記」を削除" }),
      );
      await user.click(screen.getByRole("button", { name: "Delete" }));
      expect(onDelete).toHaveBeenCalledWith("2");
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("確認ダイアログで Cancel を押すと、削除せずにダイアログを閉じる", async () => {
      const { onDelete, user } = renderSidebar();
      await startEdit(user);
      await user.click(
        screen.getByRole("button", { name: "「方丈記」を削除" }),
      );
      await user.click(screen.getByRole("button", { name: "Cancel" }));
      expect(onDelete).not.toHaveBeenCalled();
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("isDeleting のとき（削除中）は、すべてのゴミ箱を押せない", async () => {
      const { user } = renderSidebar({ isDeleting: true });
      await startEdit(user);
      for (const button of screen.getAllByRole("button", {
        name: /を削除$/,
      })) {
        expect(button).toBeDisabled();
      }
    });
  });

  describe("エラー", () => {
    it("errorMessage は、編集中だけ表示する", async () => {
      const { user } = renderSidebar({
        errorMessage: "ページの削除に失敗しました。",
      });
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      await startEdit(user);
      expect(screen.getByRole("alert")).toHaveTextContent(
        "ページの削除に失敗しました。",
      );
    });
  });
});
