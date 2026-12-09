import type { MonthSummaryDto } from "lib";

export enum PlanTargetsScope {
  Month = "MONTH",
  /** January to the month, against the sum of those months' targets. */
  Year = "YEAR",
}

/** Which plan row it is: decides what "good" means. */
export enum PlanTargetKind {
  Income = "INCOME",
  Allocation = "ALLOCATION",
  Expenses = "EXPENSES",
}

/**
 * Income and allocations: pending with nothing yet, on track until reached.
 * Expenses: ok below the warning share, warning from it, exceeded past 100 %.
 */
export enum PlanTargetStatus {
  NoTarget = "noTarget",
  Pending = "pending",
  OnTrack = "onTrack",
  Reached = "reached",
  Ok = "ok",
  Warning = "warning",
  Exceeded = "exceeded",
}

/** Only expenses raise it: being short on income mid-month is no warning. */
export enum PlanOverallStatus {
  NoTarget = "noTarget",
  Ok = "ok",
  Warning = "warning",
  Exceeded = "exceeded",
}

export type PlanMonthType = { year: number; month: number };

/** A plan line before the target: an allocation group or all expenses. */
export type PlanLineType = {
  key: string;
  kind: PlanTargetKind.Allocation | PlanTargetKind.Expenses;
  /** Null for expenses and uncategorized: the view names them. */
  name: string | null;
  real: number;
  budgetPercent: number | null;
  /** Share of the period's income; null without income. */
  actualPercent: number | null;
};

export type PlanTargetRowType = {
  key: string;
  kind: PlanTargetKind;
  name: string | null;
  real: number;
  /** Null without an income target or a target percent. */
  target: number | null;
  /** Real / target × 100; null without a target or with a zero one. */
  percentOfTarget: number | null;
  status: PlanTargetStatus;
};

export type PlanTargetsType = {
  rows: PlanTargetRowType[];
  overall: PlanOverallStatus;
};

export type PlanTargetsDialogPropsType = {
  open: boolean;
  closeDialog: () => void;
};

export type PlanTargetRowPropsType = {
  row: PlanTargetRowType;
  currency: MonthSummaryDto["baseCurrency"];
};
