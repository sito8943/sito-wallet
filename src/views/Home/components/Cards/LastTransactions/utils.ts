import type { UpdateDashboardCardConfigDto } from "lib";

import type { LastTransactionsFormType } from "./types";
import {
  defaultConfig,
  MAX_LAST_TRANSACTIONS_LIMIT,
  MIN_LAST_TRANSACTIONS_LIMIT,
} from "./constants";
import { parseCardConfig } from "../utils";
import { normalizeIds } from "../MonthFlow/utils";

export const clampLimit = (value: unknown): number => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return defaultConfig.limit;
  return Math.min(
    MAX_LAST_TRANSACTIONS_LIMIT,
    Math.max(MIN_LAST_TRANSACTIONS_LIMIT, Math.round(parsed)),
  );
};

/**
 * Config keys this card owns; other stored keys survive a save (mergeCardConfig).
 */
export const CONFIG_KEYS = [
  "account",
  "categories",
  "categoryIds",
  "excludedCategoryIds",
  "limit",
  "showFiltersAsBadge",
] as const;

export const formToDto = (
  data: LastTransactionsFormType,
): UpdateDashboardCardConfigDto => {
  const categories = data.categories ?? [];
  const stringified = JSON.stringify({
    account: data.account,
    categories,
    categoryIds: categories.map((category) => category.id),
    excludedCategoryIds: normalizeIds(data.excludedCategoryIds),
    limit: clampLimit(data.limit),
    showFiltersAsBadge: !!data.showFiltersAsBadge,
  });
  return {
    userId: data.userId,
    id: data.id,
    config: stringified,
  };
};

export const parseFormConfig = (
  cfg?: string | null,
): LastTransactionsFormType =>
  parseCardConfig<LastTransactionsFormType, LastTransactionsFormType>(
    cfg,
    defaultConfig,
    (parsed) => {
      const merged = { ...defaultConfig, ...parsed };
      const categories = merged.categories ?? [];
      return {
        ...merged,
        categories,
        categoryIds: categories.map((category) => category.id),
        excludedCategories: [],
        excludedCategoryIds: normalizeIds(parsed.excludedCategoryIds),
        limit: clampLimit(merged.limit),
      };
    },
  );

export const getActiveFiltersCount = (
  formConfig: LastTransactionsFormType,
): number =>
  (formConfig.account ? 1 : 0) +
  (formConfig.categories?.length ? 1 : 0) +
  ((formConfig.excludedCategoryIds?.length ?? 0) > 0 ? 1 : 0);
