import type {
  FilterMonthSummaryDto,
  MonthSummaryDto,
  UpdateDashboardCardConfigDto,
} from "lib";
import { MonthSummaryPeriod } from "lib";
import type {
  MonthSummaryFormType,
  MonthSummaryMonthChoiceType,
  MonthSummaryMonthType,
  MonthSummarySectionEntryType,
  MonthSummarySectionKeyType,
  MonthSummaryViewType,
} from "./types";
import type { StoredMonthSummaryConfigType } from "./types";
import {
  MONTH_SUMMARY_SECTION_KEYS,
  LEGACY_ACCOUNTS_VIEW,
  MONTH_SUMMARY_VIEWS,
  MONTH_SUMMARY_PERIODS,
  MONTH_SUMMARY_MONTH_CHOICES,
  DEFAULT_MONTH_SUMMARY_PERIOD,
  DEFAULT_MONTH_SUMMARY_MONTH,
  WEEK_PERIODS,
  defaultConfig,
} from "./constants";
import { parseCardConfig } from "../utils";

/**
 * Config keys this card owns; other stored keys survive a save (mergeCardConfig).
 */
export const CONFIG_KEYS = [
  "view",
  "section",
  "categoryIds",
  "accountsInOwnCurrency",
  "showFiltersAsBadge",
  "showPeriodPicker",
  "period",
  "month",
] as const;

const normalizeIds = (value: unknown): number[] =>
  Array.isArray(value)
    ? value.filter((id): id is number => typeof id === "number")
    : [];

export const normalizePeriod = (value: unknown): MonthSummaryPeriod =>
  MONTH_SUMMARY_PERIODS.includes(value as MonthSummaryPeriod)
    ? (value as MonthSummaryPeriod)
    : DEFAULT_MONTH_SUMMARY_PERIOD;

export const normalizeMonthChoice = (
  value: unknown,
): MonthSummaryMonthChoiceType =>
  MONTH_SUMMARY_MONTH_CHOICES.includes(value as MonthSummaryMonthChoiceType)
    ? (value as MonthSummaryMonthChoiceType)
    : DEFAULT_MONTH_SUMMARY_MONTH;

export const formToDto = (
  data: MonthSummaryFormType,
): UpdateDashboardCardConfigDto => ({
  userId: data.userId,
  id: data.id,
  config: JSON.stringify({
    view: "CATEGORIES",
    ...(data.section ? { section: data.section } : {}),
    categoryIds: normalizeIds(data.categoryIds),
    showFiltersAsBadge: !!data.showFiltersAsBadge,
    showPeriodPicker: !!data.showPeriodPicker,
    period: normalizePeriod(data.period),
    month: normalizeMonthChoice(data.month),
  }),
});

export const parseFormConfig = (cfg?: string | null): MonthSummaryFormType =>
  parseCardConfig<StoredMonthSummaryConfigType, MonthSummaryFormType>(
    cfg,
    defaultConfig,
    (parsed) => {
      // The old ACCOUNTS view is a categories card without filters.
      const legacyAccounts =
        (parsed.view as string | undefined) === LEGACY_ACCOUNTS_VIEW;
      return {
        view: legacyAccounts
          ? "CATEGORIES"
          : MONTH_SUMMARY_VIEWS.includes(parsed.view as MonthSummaryViewType)
            ? (parsed.view as MonthSummaryViewType)
            : "FULL",
        section:
          !legacyAccounts &&
          MONTH_SUMMARY_SECTION_KEYS.includes(
            parsed.section as MonthSummarySectionKeyType,
          )
            ? (parsed.section as MonthSummarySectionKeyType)
            : "",
        categoryIds: legacyAccounts ? [] : normalizeIds(parsed.categoryIds),
        accountsInOwnCurrency: !!parsed.accountsInOwnCurrency,
        showFiltersAsBadge: !!parsed.showFiltersAsBadge,
        showPeriodPicker: !!parsed.showPeriodPicker,
        period: normalizePeriod(parsed.period),
        month: normalizeMonthChoice(parsed.month),
      };
    },
  );

export const getActiveFiltersCount = (
  formConfig: MonthSummaryFormType,
): number =>
  (formConfig.view !== "CATEGORIES" && formConfig.accountsInOwnCurrency
    ? 1
    : 0) +
  (formConfig.period !== DEFAULT_MONTH_SUMMARY_PERIOD ? 1 : 0) +
  (formConfig.month !== DEFAULT_MONTH_SUMMARY_MONTH ? 1 : 0);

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

/** Month for a CURRENT/PREVIOUS choice, relative to `now`. */
export const resolveMonth = (
  choice: MonthSummaryMonthChoiceType,
  now: Date = new Date(),
): MonthSummaryMonthType =>
  choice === "PREVIOUS"
    ? shiftMonth(getCurrentMonth(now), -1)
    : getCurrentMonth(now);

/** True when `value` is the current month or a later one. */
export const isCurrentOrFutureMonth = (
  value: MonthSummaryMonthType,
  now: Date = new Date(),
): boolean => {
  const current = getCurrentMonth(now);
  return value.year * 12 + value.month >= current.year * 12 + current.month;
};

export const formatMonthLabel = (
  value: MonthSummaryMonthType,
  locale: string,
): string =>
  new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(
    new Date(value.year, value.month - 1, 1),
  );

export const toFilters = (
  value: MonthSummaryMonthType,
  period: MonthSummaryPeriod,
): FilterMonthSummaryDto => ({ year: value.year, month: value.month, period });

/** 0-3 for S1-S4, null for any other period. */
export const getSelectedWeek = (period: MonthSummaryPeriod): number | null => {
  const index = WEEK_PERIODS.indexOf(period);
  return index === -1 ? null : index;
};

/** Long month name ("diciembre"), lowercase in most locales. */
export const formatMonthName = (
  value: MonthSummaryMonthType,
  locale: string,
): string =>
  new Intl.DateTimeFormat(locale, { month: "long" }).format(
    new Date(value.year, value.month - 1, 1),
  );

export const capitalize = (value: string): string =>
  value.charAt(0).toUpperCase() + value.slice(1);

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

const SECTION_FIELDS: Record<
  MonthSummarySectionKeyType,
  "income" | "allocations" | "expenses"
> = {
  INCOME: "income",
  ALLOCATIONS: "allocations",
  EXPENSES: "expenses",
};

/**
 * Sections drawn by the CATEGORIES view. `section` picks one (undefined/empty =
 * all three, in response order). Non-empty `categoryIds` narrow it: a group id
 * keeps the whole group; a line id keeps that line inside its group and the
 * group total becomes the sum of the kept lines. Unknown ids are ignored and
 * the uncategorized group (id null) only shows without narrowing. Sections
 * left without groups are dropped.
 */
export const filterMonthSummarySections = (
  data: MonthSummaryDto,
  section: MonthSummarySectionKeyType | "" | null | undefined,
  categoryIds: number[] | null | undefined,
): MonthSummarySectionEntryType[] => {
  const ids = new Set(categoryIds ?? []);
  const narrowed = ids.size > 0;
  const keys = section ? [section] : MONTH_SUMMARY_SECTION_KEYS;

  return keys
    .map((key) => {
      const source = data[SECTION_FIELDS[key]];
      if (!narrowed) return { key, section: source };

      const groups = source.groups.flatMap((group) => {
        if (group.id === null) return [];
        if (ids.has(group.id)) return [group];
        const categories = group.categories.filter((line) => ids.has(line.id));
        if (categories.length === 0) return [];
        return [
          {
            ...group,
            categories,
            total: categories.reduce((sum, line) => sum + line.total, 0),
          },
        ];
      });
      return {
        key,
        section: {
          groups,
          total: groups.reduce((sum, group) => sum + group.total, 0),
        },
      };
    })
    .filter((entry) => entry.section.groups.length > 0);
};

/** i18n key (under monthSummary.defaultTitles) for a card instance. */
export const getDefaultTitleKey = (
  view: MonthSummaryViewType,
  section: MonthSummarySectionKeyType | "",
): string =>
  view === "CATEGORIES"
    ? section
      ? section.toLowerCase()
      : "categories"
    : "full";

/** Nothing to draw for this card instance. */
export const isViewEmpty = (
  data: MonthSummaryDto,
  config: Pick<MonthSummaryFormType, "view" | "section" | "categoryIds">,
): boolean => {
  if (config.view === "CATEGORIES")
    return (
      filterMonthSummarySections(data, config.section, config.categoryIds)
        .length === 0
    );
  return isSummaryEmpty(data);
};
