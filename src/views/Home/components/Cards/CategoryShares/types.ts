import type { FieldValues } from "react-hook-form";

// lib
import type {
  CommonAccountDto,
  CommonTransactionCategoryDto,
  UpdateDashboardCardConfigDto,
} from "lib";
import type { DashboardCardItemPropsType } from "../types";
import type { MonthSummaryMonthChoiceType } from "../MonthSummary/types";

export type { ConfigFormDialogPropsType } from "../types";

export type CategorySharesPropsType = DashboardCardItemPropsType;

/** Card config persisted (as JSON) in the dashboard card `config` column. */
export interface CategorySharesFormType
  extends
    Omit<UpdateDashboardCardConfigDto, "config" | "userId" | "id">,
    FieldValues {
  /** Relative to today: this month or the one before. */
  month: MonthSummaryMonthChoiceType;
  /** Show the in-card month navigator. */
  showMonthPicker: boolean;
  /** Bars per group instead of per category (the in-card chips start here). */
  byGroup: boolean;
  /** Money in or out (the in-card chips start here). */
  direction: CategorySharesDirectionType;
  /** Resolved from `accountIds` when the dialog opens; never persisted. */
  accounts: CommonAccountDto[];
  /** Only these accounts count; empty = all. */
  accountIds: number[];
  /** Resolved from `excludedCategoryIds`; never persisted. */
  excludedCategories: CommonTransactionCategoryDto[];
  /** Categories (or groups, with their children) left out. */
  excludedCategoryIds: number[];
  /** Show the active filters as a count badge instead of chips. */
  showFiltersAsBadge: boolean;
}

/** IN: income. OUT: allocations + expenses (like the month flow's "Out"). */
export type CategorySharesDirectionType = "IN" | "OUT";

/** One bar of the card. */
export type CategoryShareType = {
  key: string;
  /** Null on the "Others" bar and on uncategorized: the view names them. */
  name: string | null;
  isOthers: boolean;
  amount: number;
  /** Of the month's money in or out, one decimal. */
  percent: number;
};

export type CategoryShareBarPropsType = {
  share: CategoryShareType;
  /** The biggest amount: a full bar. */
  scale: number;
  currency: { symbol: string } | null;
};
