import type { MonthSummaryPeriod } from "./MonthSummaryPeriod";

export interface MonthSummaryCurrencyDto {
  id: number;
  name: string;
  symbol: string;
}

export interface MonthSummaryCategoryDto {
  id: number;
  code: string | null;
  name: string;
  color: string | null;
  total: number;
  actualPercent: number | null;
}

export interface MonthSummaryGroupDto {
  /** null = uncategorized. */
  id: number | null;
  code: string | null;
  name: string | null;
  color: string | null;
  budgetPercent: number | null;
  total: number;
  actualPercent: number | null;
  categories: MonthSummaryCategoryDto[];
}

export interface MonthSummarySectionDto {
  total: number;
  groups: MonthSummaryGroupDto[];
}

export interface MonthSummaryAccountDto {
  accountId: number;
  name: string;
  currency: MonthSummaryCurrencyDto;
  opening: number;
  incoming: number;
  outgoing: number;
  closing: number;
  closingInOwnCurrency: number;
}

export interface MonthSummaryDto {
  year: number;
  month: number;
  period: MonthSummaryPeriod;
  from: string;
  to: string;
  baseCurrency: MonthSummaryCurrencyDto | null;
  missingRateCurrencyIds: number[];
  income: MonthSummarySectionDto;
  allocations: MonthSummarySectionDto;
  expenses: MonthSummarySectionDto;
  available: number;
  profit: number;
  accounts: MonthSummaryAccountDto[];
  /** Expenses of weeks S1-S4. */
  weeklyExpenses: number[];
}
