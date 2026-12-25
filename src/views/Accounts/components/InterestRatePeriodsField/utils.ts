import type { InterestRateBandDto, InterestRatePeriodDto } from "lib";
import { parseNullableNumber } from "lib";

// types
import type {
  AccountInterestFormValue,
  InterestRateBandFormType,
  InterestRatePeriodFormType,
} from "../../types";
import type { RatePeriodsError } from "./types";

// constants
import { MAX_DECIMALS, MAX_RATE } from "./constants";

const hasTooManyDecimals = (value: number): boolean =>
  Number(value.toFixed(MAX_DECIMALS)) !== value;

const byDate = (
  a: InterestRatePeriodFormType,
  b: InterestRatePeriodFormType,
): number => a.from.localeCompare(b.from);

const latestOf = (
  periods: InterestRatePeriodFormType[],
): InterestRatePeriodFormType | undefined =>
  [...periods].sort(byDate)[periods.length - 1];

const getBandsError = (
  bands: InterestRateBandFormType[],
): RatePeriodsError | null => {
  let previousLimit = 0;
  for (const [index, band] of bands.entries()) {
    const rate = parseNullableNumber(band.rate);
    const aer = parseNullableNumber(band.aer);
    if (rate === null) return "rateRequired";
    if ([rate, aer ?? 0].some((value) => value < 0 || value > MAX_RATE))
      return "rateRange";
    if ([rate, aer ?? 0].some(hasTooManyDecimals)) return "decimals";

    // The last band covers the rest of the balance: it has no limit.
    if (index === bands.length - 1) continue;
    const upTo = parseNullableNumber(band.upTo);
    if (upTo === null) return "upToRequired";
    if (upTo <= previousLimit) return "upToOrder";
    if (hasTooManyDecimals(upTo)) return "decimals";
    previousLimit = upTo;
  }
  return null;
};

/**
 * First problem of a schedule, or null when it can be saved. The account's own
 * rate is needed too: it applies before the first date.
 */
export const getRatePeriodsError = (
  periods: InterestRatePeriodFormType[] | null | undefined,
  baseRate: AccountInterestFormValue,
): RatePeriodsError | null => {
  if (periods?.length && parseNullableNumber(baseRate) === null)
    return "baseRateRequired";
  const dates = new Set<string>();
  for (const { from, bands } of periods ?? []) {
    if (!from) return "fromRequired";
    if (dates.has(from)) return "fromDuplicated";
    dates.add(from);
    const error = getBandsError(bands);
    if (error) return error;
  }
  return null;
};

/**
 * Form rows as the API expects them, sorted by date. Null when the form never
 * had the field (an older server or cached account): the API then keeps
 * whatever it has, while [] would clear it.
 */
export const normalizeRatePeriods = (
  periods: InterestRatePeriodFormType[] | null | undefined,
): InterestRatePeriodDto[] | null =>
  periods
    ? [...periods].sort(byDate).map(({ from, bands }) => ({
        from,
        bands: bands.map((band, index): InterestRateBandDto => ({
          upTo:
            index === bands.length - 1 ? null : parseNullableNumber(band.upTo),
          rate: parseNullableNumber(band.rate) ?? 0,
          aer: parseNullableNumber(band.aer),
        })),
      }))
    : null;

/** Rows for a new period: a copy of the latest one, or the account's rate split in two. */
export const createRatePeriod = (
  periods: InterestRatePeriodFormType[],
  baseRate: AccountInterestFormValue,
  baseAer: AccountInterestFormValue,
  today: string,
): InterestRatePeriodFormType => {
  const latest = latestOf(periods);
  if (latest)
    return { from: "", bands: latest.bands.map((band) => ({ ...band })) };

  const rates = { rate: baseRate ?? "", aer: baseAer ?? "" };
  return {
    from: today,
    bands: [
      { upTo: "", ...rates },
      { upTo: null, ...rates },
    ],
  };
};

/** NIR of each band in force on `day` (YYYY-MM-DD); empty before the first period. */
export const getRatesOn = (
  periods: InterestRatePeriodFormType[] | null | undefined,
  day: string,
): number[] => {
  const current = latestOf(
    (periods ?? []).filter(({ from }) => from && from <= day),
  );
  return (current?.bands ?? [])
    .map((band) => parseNullableNumber(band.rate))
    .filter((rate): rate is number => rate !== null);
};

/** Date of the next rate change after `day`, or null. */
export const getNextPeriodDate = (
  periods: InterestRatePeriodFormType[] | null | undefined,
  day: string,
): string | null =>
  (periods ?? [])
    .map(({ from }) => from)
    .filter((from) => from > day)
    .sort()[0] ?? null;
