import { describe, expect, it } from "vitest";

import type { MonthSummaryDto, MonthSummaryGroupDto } from "lib";
import { MonthSummaryPeriod } from "lib";

import { categorySharesOf, formToDto, parseFormConfig } from "./utils";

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

describe("config", () => {
  it("defaults to this month, picker, per category", () => {
    expect(parseFormConfig(null)).toEqual({
      month: "CURRENT",
      showMonthPicker: true,
      byGroup: false,
    });
  });

  it("round-trips", () => {
    const dto = formToDto({
      id: 1,
      userId: 2,
      month: "PREVIOUS",
      showMonthPicker: false,
      byGroup: true,
    });
    expect(parseFormConfig(dto.config)).toEqual({
      month: "PREVIOUS",
      showMonthPicker: false,
      byGroup: true,
    });
  });
});
