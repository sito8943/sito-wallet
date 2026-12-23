import type {
  FilterMonthSummaryDto,
  MonthSummaryDto,
  MonthSummarySectionDto,
  UpdateDashboardCardConfigDto,
} from "lib";
import { MonthSummaryPeriod } from "lib";
import type {
  MonthSummaryFormType,
  MonthSummaryMonthChoiceType,
  MonthSummaryMonthType,
  MonthSummaryViewType,
} from "./types";
import type { StoredMonthSummaryConfigType } from "./types";
import {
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
  // Retired: no longer written, kept owned so a save drops a stored value.
  "section",
  "groupIds",
  "pickCategories",
  "categoryIds",
  "excludedCategoryIds",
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

/** Valid ids, deduped and sorted so the query key stays stable. */
const normalizeExcludedIds = (value: unknown): number[] =>
  Array.isArray(value)
    ? [
        ...new Set(
          value.map(Number).filter((id) => Number.isInteger(id) && id > 0),
        ),
      ].sort((left, right) => left - right)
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
    groupIds: normalizeIds(data.groupIds),
    pickCategories: !!data.pickCategories,
    categoryIds: data.pickCategories ? normalizeIds(data.categoryIds) : [],
    excludedCategoryIds: normalizeExcludedIds(data.excludedCategoryIds),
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
        groupIds: legacyAccounts ? [] : normalizeIds(parsed.groupIds),
        pickCategories: legacyAccounts
          ? false
          : typeof parsed.pickCategories === "boolean"
            ? parsed.pickCategories
            : normalizeIds(parsed.categoryIds).length > 0,
        categoryIds: legacyAccounts ? [] : normalizeIds(parsed.categoryIds),
        excludedCategories: [],
        excludedCategoryIds: normalizeExcludedIds(parsed.excludedCategoryIds),
        accountsInOwnCurrency: !!parsed.accountsInOwnCurrency,
        showFiltersAsBadge:
          typeof parsed.showFiltersAsBadge === "boolean"
            ? parsed.showFiltersAsBadge
            : defaultConfig.showFiltersAsBadge,
        showPeriodPicker:
          typeof parsed.showPeriodPicker === "boolean"
            ? parsed.showPeriodPicker
            : defaultConfig.showPeriodPicker,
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
  (formConfig.month !== DEFAULT_MONTH_SUMMARY_MONTH ? 1 : 0) +
  ((formConfig.excludedCategoryIds?.length ?? 0) > 0 ? 1 : 0);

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
  excludedCategoryIds: number[] = [],
): FilterMonthSummaryDto => ({
  year: value.year,
  month: value.month,
  period,
  ...(excludedCategoryIds.length ? { excludedCategoryIds } : {}),
});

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

/** A group is a category without a parent. */
export const isCategoryGroup = (category: {
  parentId?: number | null;
}): boolean => !category.parentId;

/** Options of the "Groups" picker: only categories without a parent. */
export const getGroupOptions = <
  T extends { parentId?: number | null; name: string },
>(
  categories: T[],
): T[] =>
  categories
    .filter(isCategoryGroup)
    .sort((a, b) => a.name.localeCompare(b.name));

/**
 * Options of the "Categories" picker: only categories with a parent, limited
 * to the children of the picked groups (all of them when no group is picked).
 */
export const getCategoryOptions = <
  T extends { parentId?: number | null; name: string },
>(
  categories: T[],
  groupIds: number[],
): T[] =>
  categories
    .filter(
      (category) =>
        !isCategoryGroup(category) &&
        (groupIds.length === 0 ||
          groupIds.includes(category.parentId as number)),
    )
    .sort((a, b) => a.name.localeCompare(b.name));

/** Picked category ids that still belong to a picked group. */
export const pruneCategoryIds = (
  categories: { id: number; parentId?: number | null }[],
  groupIds: number[],
  categoryIds: number[],
): number[] =>
  groupIds.length === 0
    ? categoryIds
    : categoryIds.filter((id) => {
        const parentId = categories.find((c) => c.id === id)?.parentId;
        return !!parentId && groupIds.includes(parentId);
      });

/**
 * Groups drawn by the CATEGORIES view, from all three response sections in
 * response order. Non-empty `categoryIds` keep only those lines inside their
 * groups (group total re-summed); else non-empty `groupIds` keep those whole
 * groups; else everything. Unknown ids are ignored and the uncategorized group
 * (id null) only shows without narrowing. Legacy: with no `groupIds`, ids in
 * `categoryIds` that match a response group id are treated as group ids.
 * `total` sums the kept groups.
 */
export const filterMonthSummarySections = (
  data: MonthSummaryDto,
  filter: {
    groupIds?: number[] | null;
    categoryIds?: number[] | null;
  } = {},
): MonthSummarySectionDto => {
  const all = [data.income, data.allocations, data.expenses].flatMap(
    (source) => source.groups,
  );
  const picked = filter.categoryIds ?? [];
  const legacy = !filter.groupIds?.length;
  const responseGroupIds = new Set(all.map((group) => group.id));
  const wholeGroups = new Set(
    legacy
      ? picked.filter((id) => responseGroupIds.has(id))
      : (filter.groupIds ?? []),
  );
  const lineIds = new Set(
    legacy ? picked.filter((id) => !wholeGroups.has(id)) : picked,
  );
  const narrowed = wholeGroups.size > 0 || lineIds.size > 0;
  // Picked lines win over whole groups, except legacy ids (a union before).
  const linesOnly = lineIds.size > 0 && !legacy;

  const groups = narrowed
    ? all.flatMap((group) => {
        if (group.id === null) return [];
        if (!linesOnly && wholeGroups.has(group.id)) return [group];
        const categories = group.categories.filter((line) =>
          lineIds.has(line.id),
        );
        if (categories.length === 0) return [];
        return [
          {
            ...group,
            categories,
            total: categories.reduce((sum, line) => sum + line.total, 0),
          },
        ];
      })
    : all;

  return {
    groups,
    total: groups.reduce((sum, group) => sum + group.total, 0),
  };
};

/** i18n key (under monthSummary.defaultTitles) for a card instance. */
export const getDefaultTitleKey = (view: MonthSummaryViewType): string =>
  view === "CATEGORIES" ? "categories" : "full";

/** Nothing to draw for this card instance. */
export const isViewEmpty = (
  data: MonthSummaryDto,
  config: Pick<MonthSummaryFormType, "view" | "groupIds" | "categoryIds">,
): boolean => {
  if (config.view === "CATEGORIES")
    return filterMonthSummarySections(data, config).groups.length === 0;
  return isSummaryEmpty(data);
};
