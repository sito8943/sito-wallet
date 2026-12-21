import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LocalSearchProvider } from "../LocalSearchProvider";
import { useRegisterLocalSearch } from "../useRegisterLocalSearch";
import { isFindHotkey } from "../utils";

const Field = ({ focus }: { focus: () => void }) => {
  useRegisterLocalSearch(focus);
  return null;
};

const pressFind = (shiftKey = false) =>
  window.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "f",
      metaKey: true,
      ctrlKey: true,
      shiftKey,
      cancelable: true,
    }),
  );

describe("isFindHotkey", () => {
  it("uses Cmd on mac and Ctrl elsewhere, never with Shift", () => {
    const cmdF = new KeyboardEvent("keydown", { key: "f", metaKey: true });
    const ctrlF = new KeyboardEvent("keydown", { key: "F", ctrlKey: true });
    const ctrlShiftF = new KeyboardEvent("keydown", {
      key: "f",
      ctrlKey: true,
      shiftKey: true,
    });
    expect(isFindHotkey(cmdF, true)).toBe(true);
    expect(isFindHotkey(cmdF, false)).toBe(false);
    expect(isFindHotkey(ctrlF, false)).toBe(true);
    expect(isFindHotkey(ctrlShiftF, false)).toBe(false);
  });
});

describe("LocalSearchProvider", () => {
  afterEach(() => vi.restoreAllMocks());

  it("focuses the last registered local search", () => {
    const outer = vi.fn();
    const inner = vi.fn();
    render(
      <LocalSearchProvider>
        <Field focus={outer} />
        <Field focus={inner} />
      </LocalSearchProvider>,
    );
    pressFind();
    expect(inner).toHaveBeenCalledTimes(1);
    expect(outer).not.toHaveBeenCalled();
  });

  it("falls back to the global search (Cmd/Ctrl+Shift+F) without a local one", () => {
    const shifted = vi.fn();
    const listener = (event: KeyboardEvent) => {
      if (event.shiftKey) shifted();
    };
    window.addEventListener("keydown", listener);
    const { unmount } = render(
      <LocalSearchProvider>
        <span />
      </LocalSearchProvider>,
    );
    pressFind();
    expect(shifted).toHaveBeenCalledTimes(1);
    unmount();
    window.removeEventListener("keydown", listener);
  });

  it("unregisters on unmount", () => {
    const focus = vi.fn();
    const { rerender } = render(
      <LocalSearchProvider>
        <Field focus={focus} />
      </LocalSearchProvider>,
    );
    rerender(
      <LocalSearchProvider>
        <span />
      </LocalSearchProvider>,
    );
    pressFind();
    expect(focus).not.toHaveBeenCalled();
  });
});
