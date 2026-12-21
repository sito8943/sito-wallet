import type { FieldValues } from "react-hook-form";

// lib
import type {
  CommonAccountDto,
  CommonTransactionCategoryDto,
  MonthFlowMonthDto,
  MonthSummaryCurrencyDto,
  UpdateDashboardCardConfigDto,
} from "lib";
import type { DashboardCardItemPropsType } from "../types";
import type { MonthSummaryMonthChoiceType } from "../MonthSummary/types";

export type { ConfigFormDialogPropsType } from "../types";

export type MonthFlowPropsType = DashboardCardItemPropsType;

/** Card config persisted (as JSON) in the dashboard card `config` column. */
export interface MonthFlowFormType
  extends
    Omit<UpdateDashboardCardConfigDto, "config" | "userId" | "id">,
    FieldValues {
  /** Last month of the window, relative to today. */
  month: MonthSummaryMonthChoiceType;
  /** Show the in-card month navigator. */
  showMonthPicker: boolean;
  /** How many months end at `month`. */
  months: number;
  /** Resolved from `accountIds` when the dialog opens; never persisted. */
  accounts: CommonAccountDto[];
  /** Only these accounts count; empty = all (any currency). */
  accountIds: number[];
  /** Resolved from `excludedCategoryIds`; never persisted. */
  excludedCategories: CommonTransactionCategoryDto[];
  /** Categories (or groups, with their children) left out. */
  excludedCategoryIds: number[];
  /** true: in/out summary; false: the chosen categories/groups instead. */
  byType: boolean;
  /** Resolved from `categoryIds` (in order); never persisted. */
  categories: CommonTransactionCategoryDto[];
  /** By-category mode: up to 3 categories or groups, in column order. */
  categoryIds: number[];
  /** Last row with the column totals. */
  showTotals: boolean;
  /** Show the active filters as a count badge instead of chips. */
  showFiltersAsBadge: boolean;
  /** Table column: profit as a percent of income. */
  showSavingsRate: boolean;
  /** Table column: expenses as a percent of income. */
  showSpendingRate: boolean;
}

/** One by-category column: the picked item and how to show it. */
export type MonthFlowCategoryColumnType = {
  categoryId: number;
  label: string;
  /** Category colour; null falls back to the palette. */
  color: string | null;
  isIncome: boolean;
};

export type MonthFlowChartPropsType = {
  months: MonthFlowMonthDto[];
  currency: MonthSummaryCurrencyDto | null;
  /** Set (non-empty) = by-category mode. */
  columns?: MonthFlowCategoryColumnType[];
};

export type MonthFlowTablePropsType = MonthFlowChartPropsType & {
  showSavingsRate: boolean;
  showSpendingRate: boolean;
  showTotals: boolean;
};
