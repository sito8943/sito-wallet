import { describe, expect, it } from "vitest";

import type { MonthSummaryDto, MonthSummaryGroupDto } from "lib";
import { MonthSummaryPeriod } from "lib";

import {
  categorySharesOf,
  formToDto,
  getActiveFiltersCount,
  hasCategoryGroups,
  parseFormConfig,
  summaryFiltersOf,
} from "./utils";

const category = (id: number, total: number) => ({
  id,
  code: null,
  name: `C${id}`,
  color: null,
  total,
  actualPercent: null,
});

const group = (
  id: number | null,
  total: number,
  categories: ReturnType<typeof category>[] = [],
): MonthSummaryGroupDto => ({
  id,
  code: null,
  name: id == null ? null : `G${id}`,
  color: null,
  budgetPercent: null,
  total,
  actualPercent: null,
  categories,
});

const summary = (groups: MonthSummaryGroupDto[]): MonthSummaryDto => ({
  year: 2026,
  month: 12,
  period: MonthSummaryPeriod.Month,
  from: "",
  to: "",
  baseCurrency: null,
  missingRateCurrencyIds: [],
  income: { total: 0, groups: [] },
  allocations: { total: 0, groups: [] },
  expenses: { total: groups.reduce((sum, g) => sum + g.total, 0), groups },
  available: 0,
  profit: 0,
  accounts: [],
  weeklyExpenses: [],
});

describe("categorySharesOf", () => {
  it("is empty without expenses", () => {
    expect(categorySharesOf(summary([]), false)).toEqual([]);
  });

  it("lists categories biggest first, with what was booked on the group", () => {
    const shares = categorySharesOf(
      summary([group(1, 100, [category(10, 30), category(11, 50)])]),
      false,
    );
    expect(shares.map((s) => [s.key, s.amount, s.percent])).toEqual([
      ["c11", 50, 50],
      ["c10", 30, 30],
      ["g1", 20, 20],
    ]);
  });

  it("goes per group when asked", () => {
    const shares = categorySharesOf(
      summary([group(1, 25, [category(10, 25)]), group(2, 75)]),
      true,
    );
    expect(shares.map((s) => s.key)).toEqual(["g2", "g1"]);
  });

  it("puts the rest in Others so the bars add up to the total", () => {
    const shares = categorySharesOf(
      summary([group(1, 10), group(2, 20), group(3, 30), group(null, 5)]),
      true,
      "OUT",
      2,
    );
    expect(shares.map((s) => [s.key, s.amount])).toEqual([
      ["g3", 30],
      ["g2", 20],
      ["others", 15],
    ]);
    expect(shares[2].isOthers).toBe(true);
  });

  it("skips zero entries", () => {
    const shares = categorySharesOf(
      summary([group(1, 10, [category(10, 10), category(11, 0)])]),
      false,
    );
    expect(shares.map((s) => s.key)).toEqual(["c10"]);
  });
});

describe("direction", () => {
  const section = (groups: MonthSummaryGroupDto[]) => ({
    total: groups.reduce((sum, g) => sum + g.total, 0),
    groups,
  });
  const full: MonthSummaryDto = {
    ...summary([group(3, 60), group(null, 10)]),
    income: section([group(1, 200, [category(10, 150), category(11, 50)])]),
    allocations: section([group(2, 30), group(null, 5)]),
  };

  it("money out adds allocations to expenses", () => {
    const shares = categorySharesOf(full, true, "OUT");
    expect(shares.map((s) => [s.key, s.amount, s.percent])).toEqual([
      ["g3", 60, 57.1],
      ["g2", 30, 28.6],
      ["gnone", 15, 14.3],
    ]);
  });

  it("uncategorized in both sections is one bar", () => {
    const keys = categorySharesOf(full, false, "OUT").map((s) => s.key);
    expect(keys.filter((key) => key === "gnone")).toHaveLength(1);
  });

  it("money in uses income only", () => {
    const shares = categorySharesOf(full, false, "IN");
    expect(shares.map((s) => [s.key, s.percent])).toEqual([
      ["c10", 75],
      ["c11", 25],
    ]);
  });

  it("is empty without income", () => {
    expect(categorySharesOf(summary([group(1, 10)]), false, "IN")).toEqual([]);
  });
});

describe("summaryFiltersOf", () => {
  const month = { year: 2026, month: 12, period: MonthSummaryPeriod.Month };

  it("leaves empty filters out (shared request with the summary card)", () => {
    expect(
      summaryFiltersOf(month, { accountIds: [], excludedCategoryIds: [] }),
    ).toEqual(month);
  });

  it("sends accounts and excluded categories", () => {
    expect(
      summaryFiltersOf(month, { accountIds: [3], excludedCategoryIds: [7] }),
    ).toEqual({ ...month, accountIds: [3], excludedCategoryIds: [7] });
  });
});

describe("config", () => {
  const defaults = {
    month: "CURRENT",
    showMonthPicker: true,
    byGroup: false,
    direction: "OUT",
    accounts: [],
    accountIds: [],
    excludedCategories: [],
    excludedCategoryIds: [],
    showFiltersAsBadge: false,
  };

  it("defaults to this month, picker, money out per category", () => {
    expect(parseFormConfig(null)).toEqual(defaults);
  });

  it("keeps old configs working", () => {
    expect(
      parseFormConfig(
        JSON.stringify({ month: "PREVIOUS", showMonthPicker: false }),
      ),
    ).toEqual({ ...defaults, month: "PREVIOUS", showMonthPicker: false });
  });

  it("drops a bad direction and bad ids", () => {
    const parsed = parseFormConfig(
      JSON.stringify({ direction: "SIDEWAYS", accountIds: [2, "x", 2, -1] }),
    );
    expect(parsed.direction).toBe("OUT");
    expect(parsed.accountIds).toEqual([2]);
  });

  it("round-trips", () => {
    const dto = formToDto({
      ...defaults,
      id: 1,
      userId: 2,
      month: "PREVIOUS",
      showMonthPicker: false,
      byGroup: true,
      direction: "IN",
      accountIds: [5, 3],
      excludedCategoryIds: [9],
      showFiltersAsBadge: true,
    } as Parameters<typeof formToDto>[0]);
    expect(parseFormConfig(dto.config)).toEqual({
      ...defaults,
      month: "PREVIOUS",
      showMonthPicker: false,
      byGroup: true,
      direction: "IN",
      accountIds: [3, 5],
      excludedCategoryIds: [9],
      showFiltersAsBadge: true,
    });
  });

  it("counts month, accounts and excluded categories as filters", () => {
    expect(getActiveFiltersCount(parseFormConfig(null))).toBe(0);
    expect(
      getActiveFiltersCount({
        ...parseFormConfig(null),
        month: "PREVIOUS",
        accountIds: [1],
        excludedCategoryIds: [2],
      }),
    ).toBe(3);
  });
});

describe("hasCategoryGroups", () => {
  it("is true only when some category is inside a group", () => {
    expect(hasCategoryGroups([{ parentId: null }, {}])).toBe(false);
    expect(hasCategoryGroups([])).toBe(false);
    expect(hasCategoryGroups([{ parentId: null }, { parentId: 4 }])).toBe(true);
  });

  it("stays on while the categories load", () => {
    expect(hasCategoryGroups(undefined)).toBe(true);
  });
});
