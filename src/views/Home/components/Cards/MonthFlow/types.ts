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
  /** Show the active filters as a count badge instead of chips. */
  showFiltersAsBadge: boolean;
  /** Table column: profit as a percent of income. */
  showSavingsRate: boolean;
  /** Table column: expenses as a percent of income. */
  showSpendingRate: boolean;
}

export type MonthFlowChartPropsType = {
  months: MonthFlowMonthDto[];
  currency: MonthSummaryCurrencyDto | null;
};

export type MonthFlowTablePropsType = MonthFlowChartPropsType & {
  showSavingsRate: boolean;
  showSpendingRate: boolean;
};
