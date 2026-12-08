import { MonthSummaryPeriod } from "lib";
import type {
  MonthSummaryFormType,
  MonthSummaryMonthChoiceType,
  MonthSummarySectionKeyType,
  MonthSummaryViewType,
} from "./types";

export const MONTH_SUMMARY_PERIODS: MonthSummaryPeriod[] = [
  MonthSummaryPeriod.Month,
  MonthSummaryPeriod.Week1,
  MonthSummaryPeriod.Week2,
  MonthSummaryPeriod.Week3,
  MonthSummaryPeriod.Week4,
  MonthSummaryPeriod.Ytd,
];

export const WEEK_PERIODS: MonthSummaryPeriod[] = [
  MonthSummaryPeriod.Week1,
  MonthSummaryPeriod.Week2,
  MonthSummaryPeriod.Week3,
  MonthSummaryPeriod.Week4,
];

export const DEFAULT_MONTH_SUMMARY_PERIOD = MonthSummaryPeriod.Month;

export const MONTH_SUMMARY_VIEWS: MonthSummaryViewType[] = [
  "FULL",
  "CATEGORIES",
];

/** A stored view from an older build that now means "CATEGORIES, no filter". */
export const LEGACY_ACCOUNTS_VIEW = "ACCOUNTS";

export const MONTH_SUMMARY_SECTION_KEYS: MonthSummarySectionKeyType[] = [
  "INCOME",
  "ALLOCATIONS",
  "EXPENSES",
];

export const MONTH_SUMMARY_MONTH_CHOICES: MonthSummaryMonthChoiceType[] = [
  "CURRENT",
  "PREVIOUS",
];

export const DEFAULT_MONTH_SUMMARY_MONTH: MonthSummaryMonthChoiceType =
  "CURRENT";

export const defaultConfig: MonthSummaryFormType = {
  view: "FULL",
  section: "",
  categoryIds: [],
  accountsInOwnCurrency: false,
  showFiltersAsBadge: false,
  showPeriodPicker: false,
  period: DEFAULT_MONTH_SUMMARY_PERIOD,
  month: DEFAULT_MONTH_SUMMARY_MONTH,
};
