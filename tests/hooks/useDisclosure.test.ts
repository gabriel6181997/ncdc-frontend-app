import { act, fireEvent, renderHook } from "@testing-library/react";

import { useDisclosure } from "@/app/hooks/useDisclosure";

describe("useDisclosure", () => {
  it("最初は閉じている", () => {
    const { result } = renderHook(useDisclosure);
    expect(result.current.isOpen).toBe(false);
  });

  it("開く・閉じるを切り替えられる", () => {
    const { result } = renderHook(useDisclosure);
    act(() => {
      result.current.handleOpen();
    });
    expect(result.current.isOpen).toBe(true);
    act(() => {
      result.current.handleClose();
    });
    expect(result.current.isOpen).toBe(false);
  });

  it("開いている間は、Esc で閉じる", () => {
    const { result } = renderHook(useDisclosure);
    act(() => {
      result.current.handleOpen();
    });
    fireEvent.keyDown(window, { key: "Escape" });
    expect(result.current.isOpen).toBe(false);
  });

  it("Esc 以外のキーでは閉じない", () => {
    const { result } = renderHook(useDisclosure);
    act(() => {
      result.current.handleOpen();
    });
    fireEvent.keyDown(window, { key: "Enter" });
    expect(result.current.isOpen).toBe(true);
  });

  it("閉じている間は、Esc を押しても開いたりしない", () => {
    const { result } = renderHook(useDisclosure);
    fireEvent.keyDown(window, { key: "Escape" });
    expect(result.current.isOpen).toBe(false);
  });

  it("閉じたら、Esc のキー操作の監視をやめる", () => {
    const removeSpy = jest.spyOn(window, "removeEventListener");
    const { result } = renderHook(useDisclosure);
    act(() => {
      result.current.handleOpen();
    });
    act(() => {
      result.current.handleClose();
    });
    expect(removeSpy).toHaveBeenCalledWith("keydown", expect.any(Function));
    removeSpy.mockRestore();
  });

  it("画面から取り除いたら、Esc のキー操作の監視をやめる", () => {
    const removeSpy = jest.spyOn(window, "removeEventListener");
    const { result, unmount } = renderHook(useDisclosure);
    act(() => {
      result.current.handleOpen();
    });
    unmount();
    expect(removeSpy).toHaveBeenCalledWith("keydown", expect.any(Function));
    removeSpy.mockRestore();
  });
});
