import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { usePickMode } from "./usePickMode";

describe("usePickMode", () => {
  it("picks in order, toggles off and clears on cancel", () => {
    const { result } = renderHook(() => usePickMode());
    act(() => result.current.start());
    act(() => result.current.toggle(3));
    act(() => result.current.toggle(1));
    expect(result.current.pickedIds).toEqual([3, 1]);
    act(() => result.current.toggle(3));
    expect(result.current.isPicked(3)).toBe(false);
    act(() => result.current.cancel());
    expect(result.current.active).toBe(false);
    expect(result.current.pickedIds).toEqual([]);
  });

  it("Escape cancels unless a dialog is open", () => {
    const { result } = renderHook(() => usePickMode());
    act(() => result.current.start());
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    document.body.appendChild(dialog);
    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    });
    expect(result.current.active).toBe(true);
    dialog.remove();
    act(() => {
      window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    });
    expect(result.current.active).toBe(false);
  });
});
