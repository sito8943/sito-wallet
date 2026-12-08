import type {
  FilterMonthSummaryDto,
  MonthSummaryDto,
  UpdateDashboardCardConfigDto,
} from "lib";
import { MonthSummaryPeriod } from "lib";
import type { MonthSummaryFormType, MonthSummaryMonthType } from "./types";
import type { StoredMonthSummaryConfigType } from "./types";
import { WEEK_PERIODS, defaultConfig } from "./constants";
import { parseCardConfig } from "../utils";

/**
 * Config keys this card owns; other stored keys survive a save (mergeCardConfig).
 */
export const CONFIG_KEYS = [
  "accountsInOwnCurrency",
  "showFiltersAsBadge",
] as const;

export const formToDto = (
  data: MonthSummaryFormType,
): UpdateDashboardCardConfigDto => ({
  userId: data.userId,
  id: data.id,
  config: JSON.stringify({
    accountsInOwnCurrency: !!data.accountsInOwnCurrency,
    showFiltersAsBadge: !!data.showFiltersAsBadge,
  }),
});

export const parseFormConfig = (cfg?: string | null): MonthSummaryFormType =>
  parseCardConfig<StoredMonthSummaryConfigType, MonthSummaryFormType>(
    cfg,
    defaultConfig,
    (parsed) => ({
      accountsInOwnCurrency: !!parsed.accountsInOwnCurrency,
      showFiltersAsBadge: !!parsed.showFiltersAsBadge,
    }),
  );

export const getActiveFiltersCount = (
  formConfig: MonthSummaryFormType,
): number => (formConfig.accountsInOwnCurrency ? 1 : 0);

export const getCurrentMonth = (
  now: Date = new Date(),
): MonthSummaryMonthType => ({
  year: now.getFullYear(),
  month: now.getMonth() + 1,
});

/** Moves `value` by `delta` months, wrapping the year. */
export const shiftMonth = (
  value: MonthSummaryMonthType,
  delta: number,
): MonthSummaryMonthType => {
  const index = value.year * 12 + (value.month - 1) + delta;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
};

/** True when `value` is the current month or a later one. */
export const isCurrentOrFutureMonth = (
  value: MonthSummaryMonthType,
  now: Date = new Date(),
): boolean => {
  const current = getCurrentMonth(now);
  return value.year * 12 + value.month >= current.year * 12 + current.month;
};

export const toFilters = (
  value: MonthSummaryMonthType,
  period: MonthSummaryPeriod,
): FilterMonthSummaryDto => ({ year: value.year, month: value.month, period });

/** 0-3 for S1-S4, null for any other period. */
export const getSelectedWeek = (period: MonthSummaryPeriod): number | null => {
  const index = WEEK_PERIODS.indexOf(period);
  return index === -1 ? null : index;
};

export const formatMonthLabel = (
  value: MonthSummaryMonthType,
  locale: string,
): string =>
  new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(
    new Date(value.year, value.month - 1, 1),
  );

/** Percent with at most one decimal: "12.5%" / "12,5 %" per locale. */
export const formatPercent = (value: number, locale: string): string =>
  `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value)}%`;

/** A group spends more than its budget share. */
export const isOverBudget = (
  actualPercent: number | null | undefined,
  budgetPercent: number | null | undefined,
): boolean =>
  actualPercent !== null &&
  actualPercent !== undefined &&
  budgetPercent !== null &&
  budgetPercent !== undefined &&
  actualPercent > budgetPercent;

/** Nothing to show: income, allocations and expenses all total 0. */
export const isSummaryEmpty = (data: MonthSummaryDto): boolean =>
  data.income.total === 0 &&
  data.allocations.total === 0 &&
  data.expenses.total === 0;

/** Weekly bars only make sense for a week period with some spending. */
export const shouldShowWeeklyBars = (
  period: MonthSummaryPeriod,
  weeklyExpenses: number[] | null | undefined,
): boolean =>
  getSelectedWeek(period) !== null &&
  !!weeklyExpenses?.some((value) => value !== 0);

/** Bar height as a percent of the tallest bar. */
export const barHeightPercent = (value: number, max: number): number =>
  max > 0 ? Math.round((Math.abs(value) / max) * 100) : 0;
