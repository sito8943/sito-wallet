import { describe, expect, it } from "vitest";

import type { MonthSummaryDto } from "lib";
import { MonthSummaryPeriod } from "lib";

import {
  barHeightPercent,
  formToDto,
  getActiveFiltersCount,
  getSelectedWeek,
  isCurrentOrFutureMonth,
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
      accountsInOwnCurrency: false,
      showFiltersAsBadge: false,
    });
    expect(parseFormConfig("{not json").accountsInOwnCurrency).toBe(false);
  });

  it("round-trips the config through formToDto", () => {
    const form = {
      ...parseFormConfig(null),
      accountsInOwnCurrency: true,
      userId: 1,
      id: 2,
    };

    const dto = formToDto(form);

    expect(parseFormConfig(dto.config).accountsInOwnCurrency).toBe(true);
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

  it("blocks navigating past the current month", () => {
    const now = new Date(2026, 11, 8);

    expect(isCurrentOrFutureMonth({ year: 2026, month: 12 }, now)).toBe(true);
    expect(isCurrentOrFutureMonth({ year: 2026, month: 11 }, now)).toBe(false);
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
