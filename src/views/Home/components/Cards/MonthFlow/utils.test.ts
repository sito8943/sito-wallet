import { describe, expect, it } from "vitest";

import {
  formatRate,
  getCategoryAmount,
  getCategoryColumns,
  getCategoryProfit,
  getCategorySavingsRate,
  getCategorySpendingRate,
  getCategoryTotals,
  getFlowTotals,
  isIncomeType,
  normalizeCategoryIds,
  getOutflow,
  getSpendingRate,
  hasCategoryOverlap,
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
      byType: true,
      categories: [],
      categoryIds: [],
      showTotals: false,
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
      byType: true,
      categoryIds: [],
      showTotals: false,
      showFiltersAsBadge: true,
      showSavingsRate: false,
      showSpendingRate: true,
    });
  });

  it("round-trips the by-category config keeping the order, max 3", () => {
    const base = parseFormConfig(null);
    expect(base).toMatchObject({
      byType: true,
      categoryIds: [],
      showTotals: false,
    });
    const dto = formToDto({
      ...base,
      byType: false,
      categoryIds: [9, 3, 9, 5, 1],
      showTotals: true,
    });
    const stored = JSON.parse(dto.config ?? "");
    expect(stored).toMatchObject({
      byType: false,
      categoryIds: [9, 3, 5],
      showTotals: true,
    });
    expect(parseFormConfig(dto.config)).toMatchObject({
      byType: false,
      categoryIds: [9, 3, 5],
      showTotals: true,
    });
    expect(normalizeCategoryIds(["x", 4, 2, 4])).toEqual([4, 2]);
  });

  it("counts the picked categories instead of the excluded ones", () => {
    const base = parseFormConfig(null);
    expect(
      getActiveFiltersCount({
        ...base,
        byType: false,
        categoryIds: [1, 2],
        excludedCategoryIds: [7],
      }),
    ).toBe(1);
  });

  describe("by category", () => {
    const month = {
      ...flow(1),
      categories: [
        { categoryId: 1, type: 1, amount: 200 },
        { categoryId: 2, type: 0, amount: 50 },
        { categoryId: 3, type: 0, amount: 30 },
      ],
    };
    const noIncome = {
      ...flow(2),
      categories: [{ categoryId: 2, type: 0, amount: 10 }],
    };

    it("maps the type in one place", () => {
      expect(isIncomeType(1)).toBe(true);
      expect(isIncomeType("IN")).toBe(true);
      expect(isIncomeType(0)).toBe(false);
      expect(isIncomeType(undefined)).toBe(false);
    });

    it("profit is IN minus OUT", () => {
      expect(getCategoryProfit(month)).toBe(120);
      expect(getCategoryProfit(noIncome)).toBe(-10);
      expect(getCategoryProfit(flow(3))).toBe(0);
      expect(getCategoryAmount(month, 2)).toBe(50);
      expect(getCategoryAmount(month, 99)).toBe(0);
    });

    it("rates use the IN total and dash without it", () => {
      expect(getCategorySavingsRate(month)).toBe(60);
      expect(getCategorySpendingRate(month)).toBe(40);
      expect(getCategorySavingsRate(noIncome)).toBeNull();
      expect(getCategorySpendingRate(noIncome)).toBeNull();
    });

    it("without server totals (older server) sums the columns", () => {
      expect(getCategoryProfit(month)).toBe(120);
      expect(getCategorySpendingRate(month)).toBe(40);
      expect(hasCategoryOverlap([month])).toBe(false);
    });

    it("uses the server totals that count a shared transaction once", () => {
      // 300 tagged with both picked OUT categories: columns 300 + 300, money out 300
      const shared = {
        ...flow(4),
        categories: [
          { categoryId: 1, type: 1, amount: 1000 },
          { categoryId: 2, type: 0, amount: 300 },
          { categoryId: 3, type: 0, amount: 300 },
        ],
        categoryIncome: 1000,
        categoryOutflow: 300,
        categoryProfit: 700,
        categoryOverlap: true,
      };
      expect(getCategoryProfit(shared)).toBe(700);
      expect(getCategorySpendingRate(shared)).toBe(30);
      expect(getCategorySavingsRate(shared)).toBe(70);
      expect(getCategoryTotals([shared, month], [2, 3]).profit).toBe(820);
      expect(hasCategoryOverlap([month, shared])).toBe(true);
      expect(hasCategoryOverlap([month])).toBe(false);
    });

    it("builds the columns in the picked order", () => {
      const columns = getCategoryColumns(
        [3, 1],
        [
          { id: 1, name: "Salary", color: "#00ff00" },
          { id: 3, name: "Food", color: null },
        ],
        [month],
      );
      expect(columns).toEqual([
        { categoryId: 3, label: "Food", color: null, isIncome: false },
        { categoryId: 1, label: "Salary", color: "#00ff00", isIncome: true },
      ]);
    });

    it("totals each column and the profit", () => {
      expect(getCategoryTotals([month, noIncome], [1, 2])).toEqual({
        byCategory: { 1: 200, 2: 60 },
        profit: 110,
      });
      expect(getFlowTotals([flow(1, 100, 10, 20), flow(2, 50, 0, 70)])).toEqual(
        { income: 150, outflow: 100, profit: 50 },
      );
    });

    it("is empty when every picked amount is zero", () => {
      expect(isEmptyFlow([month], false)).toBe(false);
      expect(
        isEmptyFlow(
          [{ ...flow(1), categories: [{ categoryId: 1, type: 1, amount: 0 }] }],
          false,
        ),
      ).toBe(true);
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
    expect(getOutflow({ allocations: 10, expenses: 20 })).toBe(30);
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
