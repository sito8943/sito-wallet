import { describe, expect, it } from "vitest";

import type { InterestRatePeriodFormType } from "../../../types";
import {
  createRatePeriod,
  getNextPeriodDate,
  getRatePeriodsError,
  getRatesOn,
  normalizeRatePeriods,
} from "../utils";

const first: InterestRatePeriodFormType = {
  from: "2026-12-26",
  bands: [
    { upTo: "3000", rate: "2.72", aer: "2.75" },
    { upTo: null, rate: "1.1434", aer: "" },
  ],
};
const second: InterestRatePeriodFormType = {
  from: "2027-01-25",
  bands: [
    { upTo: 3000, rate: 2.72, aer: 2.75 },
    { upTo: null, rate: 0.995, aer: 1 },
  ],
};
const withBands = (
  ...bands: InterestRatePeriodFormType["bands"]
): InterestRatePeriodFormType[] => [{ from: "2026-12-26", bands }];

describe("normalizeRatePeriods", () => {
  it("sorts by date and coerces strings; the last band never has a limit", () => {
    const typed = {
      ...first,
      bands: [first.bands[0], { ...first.bands[1], upTo: "99" }],
    };

    expect(normalizeRatePeriods([second, typed])).toEqual([
      {
        from: "2026-12-26",
        bands: [
          { upTo: 3000, rate: 2.72, aer: 2.75 },
          { upTo: null, rate: 1.1434, aer: null },
        ],
      },
      second,
    ]);
  });

  it("tells 'never loaded' (null, keep) from 'removed' ([], clear)", () => {
    expect(normalizeRatePeriods(undefined)).toBeNull();
    expect(normalizeRatePeriods(null)).toBeNull();
    expect(normalizeRatePeriods([])).toEqual([]);
  });
});

describe("getRatePeriodsError", () => {
  it("accepts valid schedules in any order, and none", () => {
    expect(getRatePeriodsError([second, first], 1.15)).toBeNull();
    expect(getRatePeriodsError([], "")).toBeNull();
    expect(getRatePeriodsError(undefined, "")).toBeNull();
  });

  it.each([
    ["fromRequired", [{ ...first, from: "" }]],
    ["fromDuplicated", [first, { ...second, from: first.from }]],
    [
      "upToRequired",
      withBands(
        { upTo: "", rate: 1, aer: "" },
        { upTo: null, rate: 1, aer: "" },
      ),
    ],
    [
      "upToOrder",
      withBands(
        { upTo: 0, rate: 1, aer: "" },
        { upTo: null, rate: 1, aer: "" },
      ),
    ],
    [
      "upToOrder",
      withBands(
        { upTo: 10, rate: 1, aer: "" },
        { upTo: 10, rate: 1, aer: "" },
        { upTo: null, rate: 1, aer: "" },
      ),
    ],
    ["rateRequired", withBands({ upTo: null, rate: "", aer: 1 })],
    ["rateRange", withBands({ upTo: null, rate: -1, aer: "" })],
    ["rateRange", withBands({ upTo: null, rate: 1, aer: 101 })],
    ["decimals", withBands({ upTo: null, rate: "1.00001", aer: "" })],
  ])("reports %s", (error, periods) => {
    expect(getRatePeriodsError(periods, 1.15)).toBe(error);
  });

  it("needs the account's own rate", () => {
    expect(getRatePeriodsError([first], "")).toBe("baseRateRequired");
  });
});

describe("createRatePeriod", () => {
  it("starts today with the account's rate in two bands", () => {
    expect(createRatePeriod([], "1.15", null, "2026-12-25")).toEqual({
      from: "2026-12-25",
      bands: [
        { upTo: "", rate: "1.15", aer: "" },
        { upTo: null, rate: "1.15", aer: "" },
      ],
    });
  });

  it("copies the latest period without sharing its rows", () => {
    const created = createRatePeriod([second, first], 1, 1, "2026-12-25");

    expect(created).toEqual({ from: "", bands: second.bands });
    expect(created.bands[0]).not.toBe(second.bands[0]);
  });
});

describe("rates by day", () => {
  it("uses the latest started period", () => {
    expect(getRatesOn([second, first], "2026-12-25")).toEqual([]);
    expect(getRatesOn([second, first], "2026-12-26")).toEqual([2.72, 1.1434]);
    expect(getRatesOn([second, first], "2027-01-25")).toEqual([2.72, 0.995]);
  });

  it("finds the next change", () => {
    expect(getNextPeriodDate([second, first], "2026-12-25")).toBe("2026-12-26");
    expect(getNextPeriodDate([second, first], "2026-12-26")).toBe("2027-01-25");
    expect(getNextPeriodDate([second, first], "2027-01-25")).toBeNull();
  });
});
