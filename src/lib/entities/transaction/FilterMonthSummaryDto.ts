import type { MonthSummaryPeriod } from "./MonthSummaryPeriod";

export interface FilterMonthSummaryDto {
  year: number;
  /** 1-12 */
  month: number;
  period: MonthSummaryPeriod;
}
