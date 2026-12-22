import type {
  FilterMonthSummaryDto,
  MonthSummaryDto,
  MonthSummaryGroupDto,
  MonthSummarySectionDto,
  UpdateDashboardCardConfigDto,
} from "lib";

import { TOP_CATEGORIES, defaultConfig } from "./constants";
import type {
  CategorySharesDirectionType,
  CategorySharesFormType,
  CategoryShareType,
} from "./types";
import { parseCardConfig } from "../utils";
import { normalizeMonthChoice } from "../MonthSummary/utils";
import { normalizeIds } from "../MonthFlow/utils";

type EntryType = { key: string; name: string | null; amount: number };

/** Cents, so sums and differences don't drift. */
const cents = (amount: number) => Math.round(amount * 100);

const percentOf = (amount: number, total: number) =>
  Math.round((amount * 1000) / total) / 10;

/**
 * A group's categories. What was booked on the group itself, not on one of
 * them, goes as a bar with the group's name: otherwise it would vanish.
 */
const leavesOf = (group: MonthSummaryGroupDto): EntryType[] => {
  const groupKey = `g${group.id ?? "none"}`;
  if (!group.categories.length)
    return [{ key: groupKey, name: group.name, amount: group.total }];
  const leaves = group.categories.map((category) => ({
    key: `c${category.id}`,
    name: category.name,
    amount: category.total,
  }));
  const own =
    cents(group.total) -
    leaves.reduce((sum, leaf) => sum + cents(leaf.amount), 0);
  return own === 0
    ? leaves
    : [...leaves, { key: groupKey, name: group.name, amount: own / 100 }];
};

export const normalizeDirection = (
  value: unknown,
): CategorySharesDirectionType =>
  isDirectionValue(value) ? value : defaultConfig.direction;

/** IN: income. OUT: allocations + expenses, like the month flow's "Out". */
const sectionsOf = (
  summary: MonthSummaryDto,
  direction: CategorySharesDirectionType,
): MonthSummarySectionDto[] =>
  direction === "IN"
    ? [summary.income]
    : [summary.allocations, summary.expenses];

/**
 * Sums entries with the same key: uncategorized money can sit in both
 * allocations and expenses, and it is one bar.
 */
const mergeByKey = (entries: EntryType[]): EntryType[] => {
  const byKey = new Map<string, EntryType>();
  entries.forEach((entry) => {
    const seen = byKey.get(entry.key);
    byKey.set(
      entry.key,
      seen
        ? {
            ...seen,
            amount: (cents(seen.amount) + cents(entry.amount)) / 100,
          }
        : entry,
    );
  });
  return [...byKey.values()];
};

/**
 * The month's money in or out by category, biggest first. The first `limit`
 * go on their own and the rest into "Others". "Others" is the total minus the
 * ones shown, so it also takes uncategorized money and the bars always add up
 * to the month's total. Same rules as the phone's chart.
 */
export const categorySharesOf = (
  summary: MonthSummaryDto,
  byGroup: boolean,
  direction: CategorySharesDirectionType = "OUT",
  limit = TOP_CATEGORIES,
): CategoryShareType[] => {
  const sections = sectionsOf(summary, direction);
  const total =
    sections.reduce((sum, section) => sum + cents(section.total), 0) / 100;
  if (total <= 0) return [];

  const groups = sections.flatMap((section) => section.groups);
  const entries = mergeByKey(
    byGroup
      ? groups.map((group) => ({
          key: `g${group.id ?? "none"}`,
          name: group.name,
          amount: group.total,
        }))
      : groups.flatMap(leavesOf),
  );

  const sorted = entries
    .filter((entry) => cents(entry.amount) !== 0)
    .sort((a, b) => b.amount - a.amount);
  const top = sorted.slice(0, limit);
  const shares = top.map((entry) => ({
    ...entry,
    isOthers: false,
    percent: percentOf(entry.amount, total),
  }));

  const rest =
    cents(total) - top.reduce((sum, entry) => sum + cents(entry.amount), 0);
  if (sorted.length <= limit || rest === 0) return shares;
  return [
    ...shares,
    {
      key: "others",
      name: null,
      isOthers: true,
      amount: rest / 100,
      percent: percentOf(rest / 100, total),
    },
  ];
};

/**
 * The month summary request. Empty filters are left out so an unfiltered card
 * shares its request with the month summary card.
 */
export const summaryFiltersOf = (
  month: Pick<FilterMonthSummaryDto, "year" | "month" | "period">,
  config: Pick<CategorySharesFormType, "accountIds" | "excludedCategoryIds">,
): FilterMonthSummaryDto => ({
  ...month,
  ...(config.accountIds.length ? { accountIds: config.accountIds } : {}),
  ...(config.excludedCategoryIds.length
    ? { excludedCategoryIds: config.excludedCategoryIds }
    : {}),
});

/**
 * Config keys this card owns; other stored keys survive a save (mergeCardConfig).
 */
export const CONFIG_KEYS = [
  "month",
  "showMonthPicker",
  "byGroup",
  "direction",
  "accountIds",
  "excludedCategoryIds",
  "showFiltersAsBadge",
] as const;

export const formToDto = (
  data: CategorySharesFormType,
): UpdateDashboardCardConfigDto => ({
  userId: data.userId,
  id: data.id,
  config: JSON.stringify({
    month: normalizeMonthChoice(data.month),
    showMonthPicker: !!data.showMonthPicker,
    byGroup: !!data.byGroup,
    direction: normalizeDirection(data.direction),
    accountIds: normalizeIds(data.accountIds),
    excludedCategoryIds: normalizeIds(data.excludedCategoryIds),
    showFiltersAsBadge: !!data.showFiltersAsBadge,
  }),
});

export const parseFormConfig = (cfg?: string | null): CategorySharesFormType =>
  parseCardConfig<Partial<CategorySharesFormType>, CategorySharesFormType>(
    cfg,
    defaultConfig,
    (parsed) => ({
      month: normalizeMonthChoice(parsed.month),
      showMonthPicker:
        typeof parsed.showMonthPicker === "boolean"
          ? parsed.showMonthPicker
          : defaultConfig.showMonthPicker,
      byGroup: !!parsed.byGroup,
      direction: normalizeDirection(parsed.direction),
      accounts: [],
      accountIds: normalizeIds(parsed.accountIds),
      excludedCategories: [],
      excludedCategoryIds: normalizeIds(parsed.excludedCategoryIds),
      showFiltersAsBadge: !!parsed.showFiltersAsBadge,
    }),
  );

export const getActiveFiltersCount = (
  formConfig: CategorySharesFormType,
): number =>
  (formConfig.month !== defaultConfig.month ? 1 : 0) +
  ((formConfig.accountIds?.length ?? 0) > 0 ? 1 : 0) +
  ((formConfig.excludedCategoryIds?.length ?? 0) > 0 ? 1 : 0);

export const isDirectionValue = (
  value: unknown,
): value is CategorySharesDirectionType => value === "IN" || value === "OUT";

/**
 * The user has at least one category group (a category with categories
 * inside). True while the list is still loading, so nothing flickers off.
 */
export const hasCategoryGroups = (
  categories: { parentId?: number | null }[] | undefined,
): boolean =>
  categories === undefined ||
  categories.some((category) => category.parentId != null);
