import { describe, expect, it } from "vitest";

import {
  formatRate,
  getSpendingRate,
  formToDto,
  getActiveFiltersCount,
  getSavingsRate,
  isEmptyFlow,
  monthKeyOf,
  parseFormConfig,
} from "./utils";

const flow = (month: number, income = 0, allocations = 0, expenses = 0) => ({
  year: 2026,
  month,
  income,
  allocations,
  expenses,
  profit: income - allocations - expenses,
});

describe("MonthFlow utils", () => {
  it("pads the month key", () => {
    expect(monthKeyOf({ year: 2026, month: 3 })).toBe("2026-03");
  });

  it("is empty only when no month moved money", () => {
    expect(isEmptyFlow([])).toBe(true);
    expect(isEmptyFlow([flow(1), flow(2, 0, 0, 0.001)])).toBe(true);
    expect(isEmptyFlow([flow(1), flow(2, 0, 0, 5)])).toBe(false);
  });

  it("parses the config with defaults and known windows only", () => {
    expect(parseFormConfig(null)).toMatchObject({
      month: "CURRENT",
      showMonthPicker: true,
      months: 6,
    });
    expect(
      parseFormConfig(
        '{"month":"PREVIOUS","showMonthPicker":false,"months":12}',
      ),
    ).toMatchObject({ month: "PREVIOUS", showMonthPicker: false, months: 12 });
    expect(parseFormConfig('{"months":7}').months).toBe(6);
    expect(parseFormConfig('{"months":"3"}').months).toBe(3);
  });

  it("writes the config back", () => {
    const dto = formToDto({
      id: 4,
      userId: 9,
      month: "PREVIOUS",
      showMonthPicker: false,
      months: 3,
      accounts: [],
      accountIds: [5, 2, 5],
      excludedCategories: [],
      excludedCategoryIds: [9, 7],
      showFiltersAsBadge: true,
      showSavingsRate: false,
      showSpendingRate: true,
    });
    expect(JSON.parse(dto.config ?? "")).toEqual({
      month: "PREVIOUS",
      showMonthPicker: false,
      months: 3,
      accountIds: [2, 5],
      excludedCategoryIds: [7, 9],
      showFiltersAsBadge: true,
      showSavingsRate: false,
      showSpendingRate: true,
    });
  });

  it("parses the stored ids and ignores junk", () => {
    expect(
      parseFormConfig(
        '{"accountIds":[3,1,"x",3],"excludedCategoryIds":[4],"showFiltersAsBadge":true}',
      ),
    ).toMatchObject({
      accountIds: [1, 3],
      excludedCategoryIds: [4],
      showSavingsRate: true,
      showSpendingRate: false,
      showFiltersAsBadge: true,
    });
    expect(parseFormConfig(null)).toMatchObject({
      accountIds: [],
      excludedCategoryIds: [],
    });
  });

  it("computes the savings rate", () => {
    expect(getSavingsRate({ income: 200, profit: 50 })).toBe(25);
    expect(getSavingsRate({ income: 100, profit: -10 })).toBe(-10);
    expect(getSavingsRate({ income: 0, profit: -10 })).toBeNull();
    expect(getSpendingRate({ income: 200, expenses: 150 })).toBe(75);
    expect(getSpendingRate({ income: 0, expenses: 10 })).toBeNull();
    expect(formatRate(null, "en")).toBe("—");
    expect(formatRate(25, "en")).toBe("25.0%");
    expect(formatRate(-12.34, "es")).toBe("-12,3%");
  });

  it("counts the month and window as active filters", () => {
    const base = parseFormConfig(null);
    expect(getActiveFiltersCount(base)).toBe(0);
    expect(
      getActiveFiltersCount({ ...base, month: "PREVIOUS", months: 12 }),
    ).toBe(2);
    expect(
      getActiveFiltersCount({
        ...base,
        accountIds: [1],
        excludedCategoryIds: [2],
      }),
    ).toBe(2);
  });
});
