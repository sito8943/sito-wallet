import type {
  MonthSummaryDto,
  MonthSummaryGroupDto,
  UpdateDashboardCardConfigDto,
} from "lib";

import { TOP_CATEGORIES, defaultConfig } from "./constants";
import type { CategorySharesFormType, CategoryShareType } from "./types";
import { parseCardConfig } from "../utils";
import { normalizeMonthChoice } from "../MonthSummary/utils";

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

/**
 * The month's expenses by category, biggest first. The first `limit` go on
 * their own and the rest into "Others". "Others" is the total minus the ones
 * shown, so it also takes uncategorized spending and the bars always add up
 * to the month's expenses. Same rules as the phone's chart.
 */
export const categorySharesOf = (
  summary: MonthSummaryDto,
  byGroup: boolean,
  limit = TOP_CATEGORIES,
): CategoryShareType[] => {
  const total = summary.expenses.total;
  if (total <= 0) return [];

  const entries = byGroup
    ? summary.expenses.groups.map((group) => ({
        key: `g${group.id ?? "none"}`,
        name: group.name,
        amount: group.total,
      }))
    : summary.expenses.groups.flatMap(leavesOf);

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
 * Config keys this card owns; other stored keys survive a save (mergeCardConfig).
 */
export const CONFIG_KEYS = ["month", "showMonthPicker", "byGroup"] as const;

export const formToDto = (
  data: CategorySharesFormType,
): UpdateDashboardCardConfigDto => ({
  userId: data.userId,
  id: data.id,
  config: JSON.stringify({
    month: normalizeMonthChoice(data.month),
    showMonthPicker: !!data.showMonthPicker,
    byGroup: !!data.byGroup,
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
    }),
  );

export const getActiveFiltersCount = (
  formConfig: CategorySharesFormType,
): number => (formConfig.month !== defaultConfig.month ? 1 : 0);
