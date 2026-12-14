import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useEscapeToLeave } from "../useEscapeToLeave";

const pressEscape = (target: EventTarget = document.body) =>
  target.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
  );

describe("useEscapeToLeave", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("leaves the page on Escape", () => {
    const onLeave = vi.fn();
    renderHook(() => useEscapeToLeave(onLeave));

    pressEscape();
    document.body.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );

    expect(onLeave).toHaveBeenCalledTimes(1);
  });

  it("only blurs a focused field on the first Escape", () => {
    const onLeave = vi.fn();
    renderHook(() => useEscapeToLeave(onLeave));
    const input = document.createElement("input");
    document.body.appendChild(input);
    input.focus();

    pressEscape(input);
    expect(onLeave).not.toHaveBeenCalled();
    expect(document.activeElement).not.toBe(input);

    pressEscape();
    expect(onLeave).toHaveBeenCalledTimes(1);
  });

  it("leaves Escape to an open dialog", () => {
    const onLeave = vi.fn();
    renderHook(() => useEscapeToLeave(onLeave));
    const dialog = document.createElement("div");
    dialog.setAttribute("aria-modal", "true");
    document.body.appendChild(dialog);

    pressEscape();

    expect(onLeave).not.toHaveBeenCalled();
  });

  it("skips an Escape an overlay already handled (e.g. the open side menu)", () => {
    const onLeave = vi.fn();
    renderHook(() => useEscapeToLeave(onLeave));
    const handled = new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true,
      cancelable: true,
    });
    handled.preventDefault();

    document.body.dispatchEvent(handled);
    expect(onLeave).not.toHaveBeenCalled();

    pressEscape();
    expect(onLeave).toHaveBeenCalledTimes(1);
  });

  it("does nothing when disabled or unmounted", () => {
    const onLeave = vi.fn();
    const { unmount } = renderHook(() => useEscapeToLeave(onLeave, false));
    pressEscape();
    unmount();
    renderHook(() => useEscapeToLeave(onLeave)).unmount();
    pressEscape();

    expect(onLeave).not.toHaveBeenCalled();
  });
});
