import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { CATEGORY_LIST_MODE_KEY } from "../constants";
import { useCategoryListMode } from "./useCategoryListMode";

describe("useCategoryListMode", () => {
  afterEach(() => window.localStorage.clear());

  it("starts by group and remembers the toggle", () => {
    const { result } = renderHook(() => useCategoryListMode());
    expect(result.current.mode).toBe("group");
    act(() => result.current.toggle());
    expect(result.current.mode).toBe("type");
    expect(window.localStorage.getItem(CATEGORY_LIST_MODE_KEY)).toBe("type");

    const again = renderHook(() => useCategoryListMode());
    expect(again.result.current.mode).toBe("type");
  });
});
