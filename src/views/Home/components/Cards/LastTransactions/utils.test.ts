import { describe, expect, it } from "vitest";

import { formToDto, getActiveFiltersCount, parseFormConfig } from "./utils";

describe("LastTransactions utils", () => {
  it("defaults to no excluded categories", () => {
    const parsed = parseFormConfig(null);
    expect(parsed.excludedCategoryIds).toEqual([]);
    expect(parsed.excludedCategories).toEqual([]);
    expect(getActiveFiltersCount(parsed)).toBe(0);
  });

  it("round-trips the excluded category ids and counts them", () => {
    const parsed = parseFormConfig(
      JSON.stringify({ excludedCategoryIds: [6, 2, 6, "x"] }),
    );
    expect(parsed.excludedCategoryIds).toEqual([2, 6]);
    expect(getActiveFiltersCount(parsed)).toBe(1);

    const saved = JSON.parse(formToDto(parsed).config);
    expect(saved.excludedCategoryIds).toEqual([2, 6]);
    expect(saved).not.toHaveProperty("excludedCategories");
  });
});
