import { describe, expect, it } from "vitest";

import { TransactionType, TransactionTypeResumeTime } from "lib";
import type { TransactionTypeResumeDto } from "lib";

import {
  amountFor,
  amountPatchAt,
  clampMonths,
  getCalculatorPrefill,
  getFirstNegativeMonth,
  getPeriodEnd,
  inputAmountAt,
  parseCalculatorDraft,
  projectCalculator,
  projectPeriod,
  resolveCalculatorState,
  toAmount,
} from "../utils";
import type { CalculatorPrefillType } from "../types";

const now = new Date(2026, 10, 26);

const resume = (
  total: number,
  previous?: number,
): TransactionTypeResumeDto => ({
  startDate: "2026-11-01",
  endDate: "2026-11-30",
  total,
  categorizedTotal: total,
  duplicatedAmount: 0,
  categories: [],
  ...(previous !== undefined
    ? {
        comparison: {
          startDate: "2026-10-01",
          endDate: "2026-10-31",
          total: previous,
          categorizedTotal: previous,
          duplicatedAmount: 0,
          categories: [],
        },
      }
    : {}),
});

const line = (type: TransactionType, amount: number | string, month = 1) => ({
  id: `${type}-${amount}-${month}`,
  name: "",
  type,
  amount,
  month,
});

describe("calculator projection", () => {
  // The user's example: 1.6k purchase next month, 1.2k salary, 250 on food
  const state: CalculatorPrefillType = {
    startBalance: 1000,
    months: 3,
    monthly: [line(TransactionType.In, 1200), line(TransactionType.Out, 250)],
    oneOff: [line(TransactionType.Out, "1600", 1)],
  };

  it("adds monthly lines from next month and one-offs on their month", () => {
    const results = projectCalculator(state, now);

    expect(results.map((result) => result.balance)).toEqual([
      1000, 350, 1300, 2250,
    ]);
    expect(results[1]).toMatchObject({ income: 1200, expense: 1850 });
    expect(results[1].date).toEqual(new Date(2026, 11, 1));
  });

  it("applies one-offs placed now to the current month only", () => {
    const results = projectCalculator(
      { ...state, oneOff: [line(TransactionType.Out, 1600, 0)] },
      now,
    );

    expect(results[0].balance).toBe(-600);
    expect(getFirstNegativeMonth(results)?.index).toBe(0);
  });

  it("finds no negative month when the balance holds", () => {
    expect(
      getFirstNegativeMonth(projectCalculator(state, now)),
    ).toBeUndefined();
  });
});

describe("calculator inputs", () => {
  it("parses typed amounts", () => {
    expect(toAmount("1,6")).toBe(1.6);
    expect(toAmount("")).toBe(0);
    expect(toAmount("abc")).toBe(0);
  });

  it("clamps the months", () => {
    expect(clampMonths(0)).toBe(1);
    expect(clampMonths("12")).toBe(12);
    expect(clampMonths(99)).toBe(36);
  });
});

describe("calculator prefill", () => {
  const names = { incomeName: "In", expenseName: "Out" };

  it("uses last month's totals of a current month card", () => {
    const prefill = getCalculatorPrefill({
      ...names,
      time: TransactionTypeResumeTime.CurrentMonth,
      primaryType: TransactionType.Out,
      primary: resume(986.44, 1258.45),
      opposite: resume(1344.55, 1298.3),
      balance: 2500,
    });

    expect(prefill.startBalance).toBe(2500);
    expect(
      prefill.monthly.map(({ type, amount, name }) => [type, amount, name]),
    ).toEqual([
      [TransactionType.In, 1298.3, "In"],
      [TransactionType.Out, 1258.45, "Out"],
    ]);
  });

  it("uses the card totals of a previous month card", () => {
    const prefill = getCalculatorPrefill({
      ...names,
      time: TransactionTypeResumeTime.PreviousMonth,
      primaryType: TransactionType.In,
      primary: resume(1200),
    });

    expect(prefill.startBalance).toBe(0);
    expect(prefill.monthly).toHaveLength(1);
    expect(prefill.monthly[0]).toMatchObject({ amount: 1200 });
  });

  it("leaves the lines empty for non monthly cards", () => {
    const prefill = getCalculatorPrefill({
      ...names,
      time: TransactionTypeResumeTime.CurrentWeek,
      primaryType: TransactionType.In,
      primary: resume(100, 90),
    });

    expect(prefill.monthly).toEqual([]);
  });
});

describe("calculator draft", () => {
  const prefill: CalculatorPrefillType = {
    startBalance: 500,
    months: 6,
    monthly: [],
    oneOff: [],
  };

  it("follows the account balance until the user types one", () => {
    const draft = { ...prefill, startBalance: null };
    expect(resolveCalculatorState(draft, prefill).startBalance).toBe(500);
    expect(
      resolveCalculatorState({ ...draft, startBalance: "80" }, prefill)
        .startBalance,
    ).toBe(80);
  });

  it("discards malformed drafts", () => {
    expect(parseCalculatorDraft(null)).toBeNull();
    expect(parseCalculatorDraft("{bad json")).toBeNull();
    expect(parseCalculatorDraft(JSON.stringify({ months: 3 }))).toBeNull();
    expect(
      parseCalculatorDraft(
        JSON.stringify({
          startBalance: null,
          months: 99,
          monthly: [line(TransactionType.In, 10)],
          oneOff: [],
        }),
      ),
    ).toMatchObject({ months: 36 });
  });
});

describe("calculator per-month amounts", () => {
  // Base 800; from month 3, 1000; from month 5, 500
  const salary = {
    ...line(TransactionType.In, 800),
    byMonth: { 3: 1000, 5: "500" },
  };
  const months = [1, 2, 3, 4, 5, 6];

  it("carries each typed amount forward until a later month changes it", () => {
    expect(months.map((index) => amountFor(salary, index))).toEqual([
      800, 800, 1000, 1000, 500, 500,
    ]);
    expect(
      projectCalculator(
        { startBalance: 0, months: 4, monthly: [salary], oneOff: [] },
        now,
      ).map((result) => result.income),
    ).toEqual([0, 800, 800, 1000, 1000]);
  });

  it("a cleared month carries the previous one; a typed 0 counts 0", () => {
    expect(amountFor({ ...salary, byMonth: { 3: "", 5: "500" } }, 4)).toBe(800);
    expect(amountFor({ ...salary, byMonth: { 3: "0" } }, 6)).toBe(0);
  });

  it("the input shows what is typed on that month, or what it carries", () => {
    expect(inputAmountAt(salary, 1)).toBe(800);
    expect(inputAmountAt(salary, 4)).toBe(1000);
    expect(inputAmountAt({ ...salary, byMonth: { 3: "" } }, 3)).toBe("");
  });

  it("editing month 1 changes the base; later months go to byMonth", () => {
    expect(amountPatchAt(salary, 1, "900")).toEqual({ amount: "900" });
    expect(amountPatchAt(salary, 4, "700")).toEqual({
      byMonth: { 3: 1000, 4: "700", 5: "500" },
    });
  });

  it("applies to expenses too", () => {
    const rent = { ...line(TransactionType.Out, 300), byMonth: { 2: 450 } };
    expect(
      projectCalculator(
        { startBalance: 1000, months: 3, monthly: [rent], oneOff: [] },
        now,
      ).map((result) => result.balance),
    ).toEqual([1000, 700, 250, -200]);
  });

  it("keeps byMonth through a draft round trip", () => {
    const draft = {
      startBalance: null,
      months: 3,
      monthly: [salary],
      oneOff: [],
    };
    expect(parseCalculatorDraft(JSON.stringify(draft))).toEqual({
      ...draft,
      mode: "projection",
      period: "month",
      pending: [],
    });
    expect(
      parseCalculatorDraft(
        JSON.stringify({ ...draft, monthly: [{ ...salary, byMonth: [1] }] }),
      ),
    ).toBeNull();
  });
});

describe("calculator period mode", () => {
  // Wednesday 2026-12-16
  const wednesday = new Date(2026, 11, 16, 18, 30);
  const pendingLine = (type: TransactionType, amount: number | string) => ({
    id: `${type}-${amount}`,
    name: "",
    type,
    amount,
    month: 1,
  });
  const state = (
    patch: Partial<CalculatorPrefillType>,
  ): CalculatorPrefillType => ({
    startBalance: 300,
    months: 6,
    monthly: [],
    oneOff: [],
    mode: "period",
    period: "week",
    pending: [],
    ...patch,
  });

  it("ends today, on Saturday or on the last day of the month", () => {
    expect(getPeriodEnd("day", wednesday)).toEqual(new Date(2026, 11, 16));
    expect(getPeriodEnd("week", wednesday)).toEqual(new Date(2026, 11, 19));
    expect(getPeriodEnd("month", wednesday)).toEqual(new Date(2026, 11, 31));
    // Saturday is already the last day of its week
    expect(getPeriodEnd("week", new Date(2026, 11, 19))).toEqual(
      new Date(2026, 11, 19),
    );
  });

  it("adds pending income and subtracts pending expenses", () => {
    const result = projectPeriod(
      state({
        pending: [
          pendingLine(TransactionType.Out, "120.5"),
          pendingLine(TransactionType.Out, 200),
          pendingLine(TransactionType.In, 50),
        ],
      }),
      wednesday,
    );

    expect(result).toMatchObject({
      income: 50,
      expense: 320.5,
      balance: 29.5,
      daysLeft: 4,
    });
  });

  it("counts today as a day left", () => {
    expect(projectPeriod(state({ period: "day" }), wednesday)).toMatchObject({
      daysLeft: 1,
      balance: 300,
    });
    expect(projectPeriod(state({ period: "month" }), wednesday).daysLeft).toBe(
      16,
    );
  });

  it("starts on the card period", () => {
    const prefill = (time: TransactionTypeResumeTime) =>
      getCalculatorPrefill({
        time,
        primaryType: TransactionType.Out,
        incomeName: "In",
        expenseName: "Out",
      });

    expect(prefill(TransactionTypeResumeTime.CurrentDay).period).toBe("day");
    expect(prefill(TransactionTypeResumeTime.CurrentWeek).period).toBe("week");
    expect(prefill(TransactionTypeResumeTime.CurrentYear).period).toBe("month");
    expect(prefill(TransactionTypeResumeTime.CurrentMonth).mode).toBe(
      "projection",
    );
  });

  it("rejects drafts with an unknown mode or period", () => {
    const draft = {
      startBalance: null,
      months: 3,
      monthly: [],
      oneOff: [],
      pending: [],
    };
    expect(
      parseCalculatorDraft(JSON.stringify({ ...draft, mode: "other" })),
    ).toBeNull();
    expect(
      parseCalculatorDraft(
        JSON.stringify({ ...draft, mode: "period", period: "year" }),
      ),
    ).toBeNull();
    expect(
      parseCalculatorDraft(
        JSON.stringify({ ...draft, mode: "period", period: "day" }),
      ),
    ).toMatchObject({ mode: "period", period: "day" });
  });
});
