import { describe, expect, it } from "vitest";

import type { MonthSummaryDto, MonthSummaryGroupDto } from "lib";
import { MonthSummaryPeriod } from "lib";

import {
  barPercent,
  formToDto,
  getActiveFiltersCount,
  parseFormConfig,
  planVsActualOf,
} from "./utils";

const group = (
  id: number,
  total: number,
  budgetPercent: number | null,
  actualPercent: number | null,
): MonthSummaryGroupDto => ({
  id,
  code: null,
  name: `G${id}`,
  color: null,
  budgetPercent,
  total,
  actualPercent,
  categories: [],
});

const summary = (
  income: number,
  allocations: MonthSummaryGroupDto[],
  expenses: MonthSummaryGroupDto[],
): MonthSummaryDto => ({
  year: 2026,
  month: 12,
  period: MonthSummaryPeriod.Month,
  from: "",
  to: "",
  baseCurrency: { id: 1, name: "CUP", symbol: "$" },
  missingRateCurrencyIds: [],
  income: { total: income, groups: [] },
  allocations: {
    total: allocations.reduce((sum, g) => sum + g.total, 0),
    groups: allocations,
  },
  expenses: {
    total: expenses.reduce((sum, g) => sum + g.total, 0),
    groups: expenses,
  },
  available: 0,
  profit: 0,
  accounts: [],
  weeklyExpenses: [],
});

describe("planVsActualOf", () => {
  it("has no targets when no line has a percent", () => {
    expect(planVsActualOf(summary(1000, [group(1, 100, null, 10)], []))).toEqual(
      { state: "noTargets" },
    );
  });

  it("has no base without income", () => {
    expect(planVsActualOf(summary(0, [group(1, 100, 10, null)], []))).toEqual({
      state: "noIncome",
    });
  });

  it("keeps the targeted lines and measures expenses on the income", () => {
    const chart = planVsActualOf(
      summary(
        1000,
        [group(1, 100, 20, 10), group(2, 50, null, 5)],
        [group(3, 300, 25, 30), group(4, 100, 10, 10)],
      ),
    );
    expect(chart.state).toBe("rows");
    if (chart.state !== "rows") return;
    expect(chart.rows.map((row) => row.key)).toEqual(["1", "expenses"]);
    const [saving, expenses] = chart.rows;
    expect(saving).toMatchObject({
      actualPercent: 10,
      targetPercent: 20,
      over: false,
    });
    expect(expenses).toMatchObject({
      amount: 400,
      actualPercent: 40,
      targetPercent: 35,
      over: true,
    });
    expect(chart.scale).toBe(40);
  });
});

describe("barPercent", () => {
  it("places values on the scale and clamps them", () => {
    expect(barPercent(10, 40)).toBe(25);
    expect(barPercent(50, 40)).toBe(100);
    expect(barPercent(5, 0)).toBe(0);
  });
});

describe("config", () => {
  it("defaults to this month with the picker", () => {
    expect(parseFormConfig(null)).toEqual({
      month: "CURRENT",
      showMonthPicker: true,
    });
  });

  it("round-trips and counts a non-default month", () => {
    const dto = formToDto({
      id: 1,
      userId: 2,
      month: "PREVIOUS",
      showMonthPicker: false,
    });
    const parsed = parseFormConfig(dto.config);
    expect(parsed).toEqual({ month: "PREVIOUS", showMonthPicker: false });
    expect(getActiveFiltersCount(parsed)).toBe(1);
  });
});
