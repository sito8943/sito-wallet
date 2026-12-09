import { describe, expect, it } from "vitest";

import type { IncomeTargetDto, MonthSummaryDto } from "lib";
import { MonthSummaryPeriod } from "lib";

import {
  canGoToNextMonth,
  lastTargetMonth,
  monthTargetOf,
  parseTargetAmount,
  planLinesOf,
  planTargetsOf,
  repeatForward,
  repeatLatestInto,
  yearTargetOf,
} from "./utils";
import { PlanOverallStatus, PlanTargetKind, PlanTargetStatus } from "./types";

const group = (
  id: number | null,
  total: number,
  budgetPercent: number | null,
) => ({
  id,
  code: null,
  name: id == null ? null : `G${id}`,
  color: null,
  budgetPercent,
  total,
  actualPercent: null,
  categories: [],
});

const summary = (
  income: number,
  allocations: ReturnType<typeof group>[],
  expenses: ReturnType<typeof group>[],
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

const target = (year: number, month: number, amount: number) =>
  ({
    id: year * 100 + month,
    year,
    month,
    amount,
    currency: { id: 1, name: "CUP", symbol: "$" },
  }) as IncomeTargetDto;

describe("planLinesOf", () => {
  it("adds one expenses line with the sum of the expense percents", () => {
    const lines = planLinesOf(
      summary(1000, [group(1, 100, 10)], [group(2, 50, 30), group(3, 20, 20)]),
    );
    expect(lines.map((line) => line.kind)).toEqual([
      PlanTargetKind.Allocation,
      PlanTargetKind.Expenses,
    ]);
    expect(lines[1]).toMatchObject({ real: 70, budgetPercent: 50 });
  });

  it("leaves expenses out when there are none", () => {
    expect(planLinesOf(summary(0, [group(1, 0, 10)], []))).toHaveLength(1);
  });

  it("has no expenses percent when no group has one", () => {
    const lines = planLinesOf(summary(0, [], [group(2, 5, null)]));
    expect(lines[0].budgetPercent).toBeNull();
  });
});

describe("planTargetsOf", () => {
  it("has no targets without an income target", () => {
    const plan = planTargetsOf(null, summary(500, [group(1, 10, 10)], []));
    expect(plan.overall).toBe(PlanOverallStatus.NoTarget);
    expect(plan.rows.every((row) => row.target === null)).toBe(true);
    expect(
      plan.rows.every((row) => row.status === PlanTargetStatus.NoTarget),
    ).toBe(true);
  });

  it("derives each target from the income target and its percent", () => {
    const plan = planTargetsOf(
      1000,
      summary(400, [group(1, 100, 10), group(4, 0, 5)], [group(2, 500, 60)]),
    );
    const [income, saving, empty, expenses] = plan.rows;
    expect(income).toMatchObject({
      target: 1000,
      percentOfTarget: 40,
      status: PlanTargetStatus.OnTrack,
    });
    expect(saving).toMatchObject({
      target: 100,
      status: PlanTargetStatus.Reached,
    });
    expect(empty.status).toBe(PlanTargetStatus.Pending);
    expect(expenses).toMatchObject({
      target: 600,
      status: PlanTargetStatus.Warning,
    });
    expect(plan.overall).toBe(PlanOverallStatus.Warning);
  });

  it("flags expenses over their target", () => {
    const plan = planTargetsOf(100, summary(100, [], [group(2, 61, 60)]));
    expect(plan.overall).toBe(PlanOverallStatus.Exceeded);
  });

  it("treats any expense as over a zero target", () => {
    const plan = planTargetsOf(100, summary(100, [], [group(2, 1, 0)]));
    expect(plan.rows[1].status).toBe(PlanTargetStatus.Exceeded);
  });

  it("is ok with expenses below the warning share", () => {
    const plan = planTargetsOf(100, summary(100, [], [group(2, 10, 60)]));
    expect(plan.overall).toBe(PlanOverallStatus.Ok);
  });
});

describe("targets of a period", () => {
  const targets = [
    target(2026, 1, 100),
    target(2026, 3, 50),
    target(2026, 6, 7),
  ];

  it("finds the month's target", () => {
    expect(monthTargetOf(targets, { year: 2026, month: 3 })?.amount).toBe(50);
    expect(monthTargetOf(targets, { year: 2026, month: 2 })).toBeNull();
  });

  it("sums January to the month", () => {
    expect(yearTargetOf(targets, { year: 2026, month: 5 })).toBe(150);
    expect(yearTargetOf([], { year: 2026, month: 5 })).toBeNull();
  });
});

describe("month limits", () => {
  const now = new Date(2026, 11, 9);

  it("allows targets up to a year ahead", () => {
    expect(lastTargetMonth(now)).toEqual({ year: 2027, month: 12 });
    expect(canGoToNextMonth({ year: 2027, month: 11 }, now)).toBe(true);
    expect(canGoToNextMonth({ year: 2027, month: 12 }, now)).toBe(false);
  });
});

describe("parseTargetAmount", () => {
  it("accepts comma or dot", () => {
    expect(parseTargetAmount("1,5")).toBe(1.5);
    expect(parseTargetAmount(" 200 ")).toBe(200);
    expect(parseTargetAmount("")).toBeNull();
    expect(parseTargetAmount("abc")).toBeNull();
  });
});

describe("repeat every month", () => {
  const now = { year: 2026, month: 12 };
  const until = { year: 2027, month: 3 };
  const months = (writes: { year: number; month: number; amount: number }[]) =>
    writes.map((w) => `${w.year}-${w.month}:${w.amount}`);

  it("copies the latest earlier target into an empty month", () => {
    const write = repeatLatestInto([target(2026, 10, 90)], now);
    expect(write).toEqual({ ...now, amount: 90, currencyId: 1 });
    expect(repeatLatestInto([target(2026, 12, 5)], now)).toBeNull();
  });

  it("fills forward from the current month, skipping cleared ones", () => {
    const writes = repeatForward({
      targets: [target(2026, 10, 100)],
      from: { year: 2026, month: 10 },
      until,
      notBefore: now,
      skip: new Set(["2027-02"]),
    });
    expect(months(writes)).toEqual(["2026-12:100", "2027-1:100", "2027-3:100"]);
  });

  it("replaces copies of the old amount and stops at one set by hand", () => {
    const writes = repeatForward({
      targets: [
        target(2026, 12, 200),
        target(2027, 1, 100),
        target(2027, 2, 300),
        target(2027, 3, 100),
      ],
      from: now,
      until,
      notBefore: now,
      skip: new Set(),
      replacing: 100,
    });
    expect(months(writes)).toEqual(["2027-1:200"]);
  });

  it("writes nothing without a source", () => {
    expect(
      repeatForward({
        targets: [],
        from: now,
        until,
        notBefore: now,
        skip: new Set(),
      }),
    ).toEqual([]);
  });
});
