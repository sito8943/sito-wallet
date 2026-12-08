import type { CommonTransactionCategoryDto } from "./CommonTransactionCategoryDto";
import { TransactionType } from "../transaction/TransactionType";

export const ALLOCATION_CATEGORY_KIND = 1;

/** OUT categories whose own kind, or their parent's, is allocation. */
export const filterAllocationCategories = (
  categories: CommonTransactionCategoryDto[],
): CommonTransactionCategoryDto[] => {
  const byId = new Map(categories.map((category) => [category.id, category]));
  return categories.filter((category) => {
    if (category.type !== TransactionType.Out) return false;
    if (category.kind === ALLOCATION_CATEGORY_KIND) return true;
    const parent =
      category.parentId != null ? byId.get(category.parentId) : undefined;
    return parent?.kind === ALLOCATION_CATEGORY_KIND;
  });
};
