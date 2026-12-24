// lib
import type { CommonAccountDto, CommonTransactionCategoryDto } from "lib";

export type AccountCategoryChipsPropsType = {
  account: CommonAccountDto | null;
  categories: CommonTransactionCategoryDto[];
  excludedCategories: CommonTransactionCategoryDto[];
  clearExcludedCategories: () => void;
};
