import type {
  GetSubscriptionRenewalsQuery,
  SubscriptionRenewalForecastDto,
} from "lib";
import { RenewalRangePreset } from "lib";

import type {
  SpendCurrency,
  SpendCustomPeriod,
  SpendPeriod,
  SpendRow,
  SpendSummary,
} from "./types";

export const CUSTOM_PERIODS: SpendCustomPeriod[] = [
  "NEXT_30_DAYS",
  "NEXT_3_MONTHS",
  "NEXT_6_MONTHS",
  "NEXT_12_MONTHS",
  "REST_OF_YEAR",
];

/** Default options; a card range outside this list is prepended by the dialog. */
export const SPEND_PERIODS: SpendPeriod[] = [
  RenewalRangePreset.CurrentMonth,
  "NEXT_30_DAYS",
  RenewalRangePreset.NextMonth,
  "NEXT_3_MONTHS",
  "NEXT_6_MONTHS",
  "NEXT_12_MONTHS",
  "REST_OF_YEAR",
];

export const isCustomPeriod = (
  period: SpendPeriod,
): period is SpendCustomPeriod => (CUSTOM_PERIODS as string[]).includes(period);

export const getPeriodOptions = (initial: SpendPeriod): SpendPeriod[] =>
  SPEND_PERIODS.includes(initial) ? SPEND_PERIODS : [initial, ...SPEND_PERIODS];

const pad = (value: number) => String(value).padStart(2, "0");

/** Local date-time without zone, the format the forecast endpoint takes. */
const toLocalIso = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;

const endOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59);

const MONTHS: Partial<Record<SpendPeriod, number>> = {
  NEXT_3_MONTHS: 3,
  NEXT_6_MONTHS: 6,
  NEXT_12_MONTHS: 12,
};

/**
 * Query for the existing `renewals/forecast` endpoint. Backend presets are
 * sent as-is; the rolling windows use `from`/`to` (the endpoint already
 * supports them), so no renewals are computed on the client.
 */
export const buildPeriodQuery = (
  period: SpendPeriod,
  now: Date,
  timezone: string,
): GetSubscriptionRenewalsQuery => {
  if (!isCustomPeriod(period)) return { range: period, timezone };

  const year = now.getFullYear();
  const month = now.getMonth();
  const day = now.getDate();
  const today = new Date(year, month, day);

  let to: Date;
  if (period === "NEXT_30_DAYS") {
    to = new Date(year, month, day + 29);
  } else if (period === "REST_OF_YEAR") {
    to = new Date(year, 11, 31);
  } else {
    to = new Date(year, month + (MONTHS[period] ?? 0), day - 1);
  }

  return { from: toLocalIso(today), to: toLocalIso(endOfDay(to)), timezone };
};

/**
 * Totals in the base currency, all computed by the backend (`baseCurrency`,
 * `totalInBase`, `convertedAmount`, `missingRateCurrencyIds`). The client only
 * groups the renewals by subscription.
 */
export const buildSpendSummary = (
  forecast: SubscriptionRenewalForecastDto | undefined,
): SpendSummary => {
  const base = forecast?.baseCurrency;
  const baseCurrency: SpendCurrency | null = base
    ? { id: base.id, name: base.name, symbol: base.symbol }
    : null;

  const bySubscription = new Map<number, SpendRow>();

  for (const renewal of forecast?.renewals ?? []) {
    const converted = renewal.convertedAmount ?? null;

    const row = bySubscription.get(renewal.subscriptionId) ?? {
      subscriptionId: renewal.subscriptionId,
      name: renewal.subscriptionName,
      providerName: renewal.providerName,
      providerPhoto: renewal.providerPhoto,
      count: 0,
      amount: 0,
      currency: renewal.currency,
      baseAmount: 0,
    };
    row.count += 1;
    row.amount += renewal.amount;
    row.baseAmount =
      row.baseAmount !== null && converted !== null
        ? row.baseAmount + converted
        : null;
    bySubscription.set(renewal.subscriptionId, row);
  }

  const rows = [...bySubscription.values()].sort(
    (a, b) =>
      (b.baseAmount ?? -1) - (a.baseAmount ?? -1) ||
      b.amount - a.amount ||
      a.name.localeCompare(b.name),
  );

  const missingIds = new Set(forecast?.missingRateCurrencyIds ?? []);
  const missingRateCurrencies = [
    ...new Set(
      (forecast?.renewals ?? [])
        .map((renewal) => renewal.currency)
        .filter((currency) => !!currency && missingIds.has(currency.id))
        .map((currency) => currency!.name),
    ),
  ];

  return {
    baseCurrency,
    total: forecast?.totalInBase ?? 0,
    count: forecast?.count ?? rows.reduce((sum, row) => sum + row.count, 0),
    rows,
    missingRateCurrencies,
  };
};
