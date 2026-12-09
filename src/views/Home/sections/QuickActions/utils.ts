import type { CommonTransactionCategoryDto } from "lib";
import {
  filterAllocationCategories,
  TransactionType,
  TransactionTypeResumeTime,
} from "lib";

// utils
import { parseFormConfig } from "../../components/Cards/TypeResume/utils";

// types
import type { TypeResumeTypeFormType } from "../../components/Cards/TypeResume/types";

/**
 * The phone home's rule: this month's expenses without allocations (tithe,
 * savings, investments), against income.
 */
export const getDefaultPredictionConfig = (
  categories: CommonTransactionCategoryDto[],
): TypeResumeTypeFormType => ({
  ...parseFormConfig(null),
  type: TransactionType.Out,
  time: TransactionTypeResumeTime.CurrentMonth,
  showOppositeType: true,
  compare: true,
  excludedCategoryIds: filterAllocationCategories(categories)
    .map((category) => category.id)
    .sort((left, right) => left - right),
});

/**
 * Saved filters win; without them the defaults need the categories, so it
 * stays null until they load (no request with half the exclusions).
 */
export const resolvePredictionConfig = (
  stored: string | null | undefined,
  categories: CommonTransactionCategoryDto[] | undefined,
): TypeResumeTypeFormType | null => {
  if (stored) return parseFormConfig(stored);
  return categories ? getDefaultPredictionConfig(categories) : null;
};
