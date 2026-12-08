import { describe, expect, it } from "vitest";

import type { MonthSummaryDto } from "lib";
import { MonthSummaryPeriod } from "lib";

import { mergeCardConfig } from "../utils";
import {
  CONFIG_KEYS,
  barHeightPercent,
  filterMonthSummarySections,
  getDefaultTitleKey,
  formToDto,
  getActiveFiltersCount,
  getSelectedWeek,
  resolveMonth,
  formatMonthName,
  isOverBudget,
  isSummaryEmpty,
  parseFormConfig,
  shiftMonth,
  shouldShowWeeklyBars,
  toFilters,
} from "./utils";

const section = (total: number) => ({ total, groups: [] });

const summary = (
  overrides: Partial<MonthSummaryDto> = {},
): MonthSummaryDto => ({
  year: 2026,
  month: 12,
  period: MonthSummaryPeriod.Month,
  from: "2026-12-01",
  to: "2026-12-31",
  baseCurrency: null,
  missingRateCurrencyIds: [],
  income: section(0),
  allocations: section(0),
  expenses: section(0),
  available: 0,
  profit: 0,
  accounts: [],
  weeklyExpenses: [0, 0, 0, 0],
  ...overrides,
});

describe("MonthSummary utils", () => {
  it("falls back to defaults for an empty or malformed config", () => {
    expect(parseFormConfig(null)).toEqual({
      view: "FULL",
      categoryIds: [],
      accountsInOwnCurrency: false,
      showFiltersAsBadge: false,
      showPeriodPicker: false,
      period: "MONTH",
      month: "CURRENT",
    });
    expect(parseFormConfig("{not json").accountsInOwnCurrency).toBe(false);
  });

  it("round-trips the config through formToDto", () => {
    const form = { ...parseFormConfig(null), userId: 1, id: 2 };

    const dto = formToDto(form);

    // Saving always writes the categories card and drops the legacy toggle.
    expect(JSON.parse(dto.config)).toEqual({
      view: "CATEGORIES",
      categoryIds: [],
      showFiltersAsBadge: false,
      showPeriodPicker: false,
      period: "MONTH",
      month: "CURRENT",
    });
    expect(dto.id).toBe(2);
  });

  it("counts the own-currency option as an active filter", () => {
    expect(getActiveFiltersCount(parseFormConfig(null))).toBe(0);
    expect(
      getActiveFiltersCount(parseFormConfig('{"accountsInOwnCurrency":true}')),
    ).toBe(1);
  });

  it("builds the request params from month and period", () => {
    expect(
      toFilters({ year: 2026, month: 3 }, MonthSummaryPeriod.Week2),
    ).toEqual({ year: 2026, month: 3, period: "W2" });
  });

  it("shifts months across year boundaries", () => {
    expect(shiftMonth({ year: 2026, month: 1 }, -1)).toEqual({
      year: 2025,
      month: 12,
    });
    expect(shiftMonth({ year: 2026, month: 12 }, 1)).toEqual({
      year: 2027,
      month: 1,
    });
  });

  it("defaults period and month when missing or invalid", () => {
    expect(parseFormConfig(null)).toMatchObject({
      period: "MONTH",
      month: "CURRENT",
    });
    expect(parseFormConfig('{"period":"X","month":"NEXT"}')).toMatchObject({
      period: "MONTH",
      month: "CURRENT",
    });
    expect(
      parseFormConfig('{"period":"YTD","month":"PREVIOUS"}'),
    ).toMatchObject({ period: "YTD", month: "PREVIOUS" });
  });

  it("counts a non-default period or month as active filters", () => {
    expect(
      getActiveFiltersCount(
        parseFormConfig('{"period":"W2","month":"PREVIOUS"}'),
      ),
    ).toBe(2);
  });

  it("resolves the month relative to today, wrapping January", () => {
    expect(resolveMonth("CURRENT", new Date(2026, 11, 8))).toEqual({
      year: 2026,
      month: 12,
    });
    expect(resolveMonth("PREVIOUS", new Date(2026, 11, 8))).toEqual({
      year: 2026,
      month: 11,
    });
    expect(resolveMonth("PREVIOUS", new Date(2026, 0, 15))).toEqual({
      year: 2025,
      month: 12,
    });
  });

  it("formats the month name", () => {
    expect(formatMonthName({ year: 2026, month: 12 }, "en")).toBe("December");
  });

  it("maps week periods to bar indexes", () => {
    expect(getSelectedWeek(MonthSummaryPeriod.Week3)).toBe(2);
    expect(getSelectedWeek(MonthSummaryPeriod.Month)).toBeNull();
    expect(getSelectedWeek(MonthSummaryPeriod.Ytd)).toBeNull();
  });

  it("shows weekly bars only for a week period with spending", () => {
    expect(shouldShowWeeklyBars(MonthSummaryPeriod.Week1, [0, 5, 0, 0])).toBe(
      true,
    );
    expect(shouldShowWeeklyBars(MonthSummaryPeriod.Week1, [0, 0, 0, 0])).toBe(
      false,
    );
    expect(shouldShowWeeklyBars(MonthSummaryPeriod.Month, [1, 2, 3, 4])).toBe(
      false,
    );
  });

  it("flags groups over budget only when both percents exist", () => {
    expect(isOverBudget(35, 30)).toBe(true);
    expect(isOverBudget(30, 30)).toBe(false);
    expect(isOverBudget(35, null)).toBe(false);
    expect(isOverBudget(null, 30)).toBe(false);
  });

  it("detects an empty summary", () => {
    expect(isSummaryEmpty(summary())).toBe(true);
    expect(isSummaryEmpty(summary({ expenses: section(10) }))).toBe(false);
  });

  it("scales bars against the tallest one", () => {
    expect(barHeightPercent(50, 100)).toBe(50);
    expect(barHeightPercent(5, 0)).toBe(0);
  });
});

describe("filterMonthSummarySections", () => {
  const line = (id: number, total: number) => ({
    id,
    code: null,
    name: `L${id}`,
    color: null,
    total,
    actualPercent: null,
  });
  const group = (id: number | null, categories: ReturnType<typeof line>[]) => ({
    id,
    code: null,
    name: id === null ? null : `G${id}`,
    color: null,
    budgetPercent: null,
    total: categories.reduce((sum, c) => sum + c.total, 0),
    actualPercent: null,
    categories,
  });
  const data = {
    income: { total: 50, groups: [group(1, [line(10, 50)])] },
    allocations: { total: 0, groups: [] },
    expenses: {
      total: 60,
      groups: [
        group(2, [line(20, 10), line(21, 20)]),
        group(3, [line(30, 5)]),
        group(null, [line(40, 25)]),
      ],
    },
  } as unknown as MonthSummaryDto;

  it("returns the groups of every section in response order", () => {
    const { groups, total } = filterMonthSummarySections(data, []);
    expect(groups.map((g) => g.id)).toEqual([1, 2, 3, null]);
    expect(total).toBe(groups.reduce((sum, g) => sum + g.total, 0));
  });

  it("keeps the uncategorized group only without narrowing", () => {
    expect(
      filterMonthSummarySections(data, undefined).groups.map((g) => g.id),
    ).toContain(null);
    expect(
      filterMonthSummarySections(data, [2]).groups.map((g) => g.id),
    ).toEqual([2]);
  });

  it("a group id keeps the whole group", () => {
    const { groups, total } = filterMonthSummarySections(data, [2]);
    expect(groups[0].categories).toHaveLength(2);
    expect(total).toBe(30);
  });

  it("a line id keeps the line and re-sums the group", () => {
    const { groups, total } = filterMonthSummarySections(data, [21, 30]);
    expect(groups.map((g) => g.total)).toEqual([20, 5]);
    expect(total).toBe(25);
  });

  it("mixes ids across sections", () => {
    const { groups } = filterMonthSummarySections(data, [10, 2]);
    expect(groups.map((g) => g.id)).toEqual([1, 2]);
  });

  it("ignores unknown ids", () => {
    expect(filterMonthSummarySections(data, [999]).groups).toEqual([]);
  });
});

describe("getDefaultTitleKey", () => {
  it("maps the view", () => {
    expect(getDefaultTitleKey("FULL")).toBe("full");
    expect(getDefaultTitleKey("CATEGORIES")).toBe("categories");
  });
});

describe("month summary config", () => {
  it("defaults to the FULL view", () => {
    expect(parseFormConfig(null).view).toBe("FULL");
    expect(parseFormConfig('{"view":"nope"}').view).toBe("FULL");
  });

  it("reads the old ACCOUNTS view as unfiltered CATEGORIES", () => {
    expect(
      parseFormConfig(
        '{"view":"ACCOUNTS","section":"INCOME","categoryIds":[3]}',
      ),
    ).toMatchObject({ view: "CATEGORIES", categoryIds: [] });
  });

  it("round-trips the CATEGORIES config", () => {
    const form = parseFormConfig(
      '{"view":"CATEGORIES","section":"EXPENSES","categoryIds":[3,"x",4]}',
    );
    expect(form.categoryIds).toEqual([3, 4]);
    const dto = formToDto({ ...form, userId: 1, id: 2 });
    expect(JSON.parse(dto.config)).toMatchObject({
      view: "CATEGORIES",
      categoryIds: [3, 4],
    });
    expect(JSON.parse(dto.config)).not.toHaveProperty("section");
  });

  it("a save drops a stored section", () => {
    const form = parseFormConfig('{"view":"CATEGORIES","section":"INCOME"}');
    const dto = formToDto({ ...form, userId: 1, id: 2 });
    const merged = JSON.parse(
      mergeCardConfig(
        '{"view":"CATEGORIES","section":"INCOME","other":1}',
        dto.config,
        CONFIG_KEYS,
      ),
    );
    expect(merged).not.toHaveProperty("section");
    expect(merged.other).toBe(1);
  });
});
