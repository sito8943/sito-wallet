import type { FieldValues } from "react-hook-form";

// lib
import type { UpdateDashboardCardConfigDto } from "lib";
import type { DashboardCardItemPropsType } from "../types";
import type { MonthSummaryMonthChoiceType } from "../MonthSummary/types";
import type { PlanTargetKind } from "../../../sections/QuickActions/PlanTargets/types";

export type { ConfigFormDialogPropsType } from "../types";

export type PlanVsActualPropsType = DashboardCardItemPropsType;

/** Card config persisted (as JSON) in the dashboard card `config` column. */
export interface PlanVsActualFormType
  extends
    Omit<UpdateDashboardCardConfigDto, "config" | "userId" | "id">,
    FieldValues {
  /** Relative to today: this month or the one before. */
  month: MonthSummaryMonthChoiceType;
  /** Show the in-card month navigator. */
  showMonthPicker: boolean;
}

/** One bar: a plan line with a target percent. */
export type PlanVsActualRowType = {
  key: string;
  kind: PlanTargetKind.Allocation | PlanTargetKind.Expenses;
  /** Null for expenses and uncategorized: the view names them. */
  name: string | null;
  amount: number;
  /** Share of the month's income, the same the plan shows. */
  actualPercent: number;
  targetPercent: number;
  over: boolean;
};

/** Why there are no bars, or the bars. Same cases as the phone's chart. */
export type PlanVsActualChartType =
  | { state: "noTargets" }
  | { state: "noIncome" }
  | { state: "rows"; rows: PlanVsActualRowType[]; scale: number };

export type PlanVsActualBarPropsType = {
  row: PlanVsActualRowType;
  scale: number;
  currency: { symbol: string } | null;
};
