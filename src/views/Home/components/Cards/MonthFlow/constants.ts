import type { MonthFlowFormType } from "./types";

export const MONTH_FLOW_KEY = "_pages:home.dashboard.monthFlow";

/** Window sizes the config offers; the app chart shows 6. */
export const MONTH_FLOW_WINDOWS = [3, 6, 12] as const;

export const defaultConfig: MonthFlowFormType = {
  month: "CURRENT",
  showMonthPicker: true,
  months: 6,
  accounts: [],
  accountIds: [],
  excludedCategories: [],
  excludedCategoryIds: [],
  showFiltersAsBadge: false,
  showSavingsRate: true,
  showSpendingRate: false,
};
