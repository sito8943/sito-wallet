import type { FieldValues } from "react-hook-form";

// lib
import type { UpdateDashboardCardConfigDto } from "lib";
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
}

/** One bar of "Spending by category". */
export type CategoryShareType = {
  key: string;
  /** Null on the "Others" bar and on uncategorized: the view names them. */
  name: string | null;
  isOthers: boolean;
  amount: number;
  /** Of the month's expenses, one decimal. */
  percent: number;
};

export type CategoryShareBarPropsType = {
  share: CategoryShareType;
  /** The biggest amount: a full bar. */
  scale: number;
  currency: { symbol: string } | null;
};
