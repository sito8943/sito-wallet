import { describe, expect, it } from "vitest";

import type { CommonCurrencyDto, SubscriptionRenewalForecastDto } from "lib";
import { RenewalRangePreset } from "lib";

import {
  buildPeriodQuery,
  buildSpendSummary,
  getPeriodOptions,
} from "../utils";

const currency = (
  id: number,
  name: string,
  exchangeRate: number | null,
): CommonCurrencyDto => ({ id, name, symbol: name, exchangeRate }) as never;

const currencies = [
  currency(1, "EUR", null),
  currency(2, "USD", 0.5),
  currency(3, "CUP", null),
];

const renewal = (
  subscriptionId: number,
  subscriptionName: string,
  amount: number,
  curr: string | null,
) => ({
  subscriptionId,
  subscriptionName,
  providerName: null,
  amount,
  currency: curr,
  billingFrequency: 1,
  billingUnit: 1,
  nextRenewalAt: "2026-12-10T10:00:00",
});

const forecast = (
  renewals: ReturnType<typeof renewal>[],
): SubscriptionRenewalForecastDto => ({
  from: "2026-12-01T00:00:00",
  to: "2026-12-31T23:59:59",
  count: renewals.length,
  totals: [],
  renewals,
});

describe("buildSpendSummary", () => {
  it("converts to the base currency, groups by subscription and sorts desc", () => {
    const summary = buildSpendSummary(
      forecast([
        renewal(1, "Netflix", 10, "EUR"),
        renewal(1, "Netflix", 10, "EUR"),
        renewal(2, "Spotify", 30, "USD"),
        renewal(3, "Gym", 5, "EUR"),
      ]),
      currencies,
      1,
    );

    expect(summary.baseCurrency).toEqual({ name: "EUR", symbol: "EUR" });
    expect(summary.total).toBe(40);
    expect(summary.count).toBe(4);
    expect(summary.rows.map((row) => row.name)).toEqual([
      "Netflix",
      "Spotify",
      "Gym",
    ]);
    expect(summary.rows[1]).toMatchObject({
      count: 1,
      amount: 30,
      baseAmount: 15,
    });
    expect(summary.rows[0]).toMatchObject({ count: 2, baseAmount: 20 });
    expect(summary.missingRateCurrencies).toEqual([]);
  });

  it("leaves currencies without rate out of the total and reports them", () => {
    const summary = buildSpendSummary(
      forecast([
        renewal(1, "Netflix", 10, "EUR"),
        renewal(2, "Local", 99, "CUP"),
      ]),
      currencies,
      1,
    );

    expect(summary.total).toBe(10);
    expect(summary.missingRateCurrencies).toEqual(["CUP"]);
    expect(summary.rows.at(-1)).toMatchObject({
      name: "Local",
      baseAmount: null,
      amount: 99,
    });
  });

  it("has no base currency when the profile has none", () => {
    const summary = buildSpendSummary(
      forecast([renewal(1, "Netflix", 10, "EUR")]),
      currencies,
      null,
    );

    expect(summary.baseCurrency).toBeNull();
    expect(summary.total).toBe(0);
    expect(summary.missingRateCurrencies).toEqual(["EUR"]);
  });

  it("handles an empty forecast", () => {
    const summary = buildSpendSummary(undefined, currencies, 1);
    expect(summary).toMatchObject({ total: 0, count: 0, rows: [] });
  });
});

describe("buildPeriodQuery", () => {
  const now = new Date(2026, 11, 9, 15, 30); // 9 Dec 2026

  it("sends backend presets as range", () => {
    expect(
      buildPeriodQuery(RenewalRangePreset.NextMonth, now, "Europe/Madrid"),
    ).toEqual({ range: "NEXT_MONTH", timezone: "Europe/Madrid" });
  });

  it("builds rolling windows with from/to", () => {
    expect(buildPeriodQuery("NEXT_30_DAYS", now, "UTC")).toEqual({
      from: "2026-12-09T00:00:00",
      to: "2027-01-07T23:59:59",
      timezone: "UTC",
    });
    expect(buildPeriodQuery("NEXT_3_MONTHS", now, "UTC")).toMatchObject({
      from: "2026-12-09T00:00:00",
      to: "2027-03-08T23:59:59",
    });
    expect(buildPeriodQuery("NEXT_12_MONTHS", now, "UTC").to).toBe(
      "2027-12-08T23:59:59",
    );
    expect(buildPeriodQuery("REST_OF_YEAR", now, "UTC").to).toBe(
      "2026-12-31T23:59:59",
    );
  });
});

describe("getPeriodOptions", () => {
  it("prepends a card range that is not a default option", () => {
    expect(getPeriodOptions(RenewalRangePreset.LastYear)[0]).toBe(
      RenewalRangePreset.LastYear,
    );
    expect(getPeriodOptions("NEXT_6_MONTHS")).toHaveLength(7);
  });
});
