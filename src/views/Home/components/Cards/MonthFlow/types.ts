import type { FieldValues } from "react-hook-form";

// lib
import type {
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
}

export type MonthFlowChartPropsType = {
  months: MonthFlowMonthDto[];
  currency: MonthSummaryCurrencyDto | null;
};

export type MonthFlowTablePropsType = MonthFlowChartPropsType;
