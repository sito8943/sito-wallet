import { MonthSummaryPeriod } from "lib";
import type { MonthSummaryFormType } from "./types";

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

export const defaultConfig: MonthSummaryFormType = {
  accountsInOwnCurrency: false,
  showFiltersAsBadge: false,
};
