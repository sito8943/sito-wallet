import type { MonthSummaryCurrencyDto } from "./MonthSummaryDto";

import type { TransactionType } from "./TransactionType";

/** One selected category/group in one month (positive amount, base currency). */
export interface MonthFlowCategoryAmountDto {
  categoryId: number;
  type: TransactionType;
  /** A group is the sum of its children. */
  amount: number;
}

/** One month of "Money in and out by month", in the base currency. */
export interface MonthFlowMonthDto {
  year: number;
  /** 1-12 */
  month: number;
  /** The month summary income: leaves out the opening balance. */
  income: number;
  allocations: number;
  expenses: number;
  /** income - allocations - expenses */
  profit: number;
  /** Requested `categoryIds`, in request order; absent without them. */
  categories?: MonthFlowCategoryAmountDto[];
}

/** GET /transactions/month-flow: oldest month first. */
export interface MonthFlowDto {
  baseCurrency: MonthSummaryCurrencyDto | null;
  missingRateCurrencyIds: number[];
  months: MonthFlowMonthDto[];
}

export interface FilterMonthFlowDto {
  /** Last month of the window. */
  year: number;
  /** 1-12 */
  month: number;
  /** 1-12, how many months end at year/month. */
  months: number;
  /** Only these accounts (any currency); empty/absent = all. */
  accountIds?: number[];
  /** Categories left out; excluding a group leaves out its children. */
  excludedCategoryIds?: number[];
  /** Show these categories/groups (max 3, order = columns) instead of in/out. */
  categoryIds?: number[];
}
