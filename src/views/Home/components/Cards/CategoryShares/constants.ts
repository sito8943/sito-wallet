import type {
  CategorySharesDirectionType,
  CategorySharesFormType,
} from "./types";

export const CATEGORY_SHARES_KEY = "_pages:home.dashboard.categoryShares";

/** Categories that get their own bar; the rest go to "Others". */
export const TOP_CATEGORIES = 8;

export const defaultConfig: CategorySharesFormType = {
  month: "CURRENT",
  showMonthPicker: true,
  byGroup: false,
  direction: "OUT",
  accounts: [],
  accountIds: [],
  excludedCategories: [],
  excludedCategoryIds: [],
  showFiltersAsBadge: false,
};

export const CATEGORY_SHARES_DIRECTIONS: CategorySharesDirectionType[] = [
  "OUT",
  "IN",
];
