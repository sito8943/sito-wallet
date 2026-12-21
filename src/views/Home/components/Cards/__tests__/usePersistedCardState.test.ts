import { beforeEach, describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";

import {
  isBooleanValue,
  isMonthValue,
  usePersistedCardState,
} from "../usePersistedCardState";

describe("usePersistedCardState", () => {
  beforeEach(() => localStorage.clear());

  it("starts from the fallback and keeps a user change after a reload", () => {
    const first = renderHook(() =>
      usePersistedCardState(1, "byGroup", "false", () => false, isBooleanValue),
    );
    expect(first.result.current[0]).toBe(false);
    act(() => first.result.current[1](true));
    expect(first.result.current[0]).toBe(true);
    first.unmount();

    const second = renderHook(() =>
      usePersistedCardState(1, "byGroup", "false", () => false, isBooleanValue),
    );
    expect(second.result.current[0]).toBe(true);
  });

  it("does not write anything until the user changes it", () => {
    renderHook(() =>
      usePersistedCardState(2, "byGroup", "false", () => false, isBooleanValue),
    );
    expect(localStorage.length).toBe(0);
  });

  it("is per card", () => {
    const a = renderHook(() =>
      usePersistedCardState(1, "byGroup", "k", () => false, isBooleanValue),
    );
    act(() => a.result.current[1](true));
    const b = renderHook(() =>
      usePersistedCardState(2, "byGroup", "k", () => false, isBooleanValue),
    );
    expect(b.result.current[0]).toBe(false);
  });

  it("goes back to the fallback when the card config changes", () => {
    const { result, rerender } = renderHook(
      ({ configKey }) =>
        usePersistedCardState(
          3,
          "byGroup",
          configKey,
          () => false,
          isBooleanValue,
        ),
      { initialProps: { configKey: "a" } },
    );
    act(() => result.current[1](true));
    rerender({ configKey: "b" });
    expect(result.current[0]).toBe(false);

    const again = renderHook(() =>
      usePersistedCardState(3, "byGroup", "b", () => false, isBooleanValue),
    );
    expect(again.result.current[0]).toBe(false);
  });

  it("ignores stored values that fail validation", () => {
    localStorage.setItem(
      "sito-wallet:card-state:4:month",
      JSON.stringify({ configKey: "k", value: { year: "x", month: 13 } }),
    );
    const { result } = renderHook(() =>
      usePersistedCardState(
        4,
        "month",
        "k",
        () => ({ year: 2026, month: 1 }),
        isMonthValue,
      ),
    );
    expect(result.current[0]).toEqual({ year: 2026, month: 1 });
  });
});
