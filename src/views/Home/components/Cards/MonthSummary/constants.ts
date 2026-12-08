import { MonthSummaryPeriod } from "lib";
import type {
  MonthSummaryFormType,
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
  "ACCOUNTS",
];

export const MONTH_SUMMARY_SECTION_KEYS: MonthSummarySectionKeyType[] = [
  "INCOME",
  "ALLOCATIONS",
  "EXPENSES",
];

export const defaultConfig: MonthSummaryFormType = {
  view: "FULL",
  section: "",
  categoryIds: [],
  accountsInOwnCurrency: false,
  showFiltersAsBadge: false,
};
