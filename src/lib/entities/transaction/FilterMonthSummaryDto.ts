import type { MonthSummaryPeriod } from "./MonthSummaryPeriod";

export interface FilterMonthSummaryDto {
  year: number;
  /** 1-12 */
  month: number;
  period: MonthSummaryPeriod;
  /** Only these accounts; absent/empty = all. Leave out when empty so the
   * query key matches the plain summary (one shared request). */
  accountIds?: number[];
  /** Categories (or groups, with their children) left out. */
  excludedCategoryIds?: number[];
}
