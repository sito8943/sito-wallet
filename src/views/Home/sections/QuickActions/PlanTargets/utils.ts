import type { IncomeTargetDto, MonthSummaryDto } from "lib";

import {
  EXPENSES_ROW_KEY,
  EXPENSES_WARNING_PERCENT,
  INCOME_ROW_KEY,
  MAX_FUTURE_TARGET_MONTHS,
} from "./constants";
import {
  PlanOverallStatus,
  PlanTargetKind,
  PlanTargetStatus,
  type PlanLineType,
  type PlanMonthType,
  type PlanTargetRowType,
  type PlanTargetsType,
} from "./types";

/**
 * The plan's lines, as the phone's home plan: each allocation group, then one
 * "Expenses" line whose target percent is the sum of the expense groups' ones.
 * No expenses line when there are no expenses at all.
 */
export const planLinesOf = (summary: MonthSummaryDto): PlanLineType[] => {
  const allocations: PlanLineType[] = summary.allocations.groups.map(
    (group) => ({
      key: String(group.id ?? "uncategorized"),
      kind: PlanTargetKind.Allocation,
      name: group.name,
      real: group.total,
      budgetPercent: group.budgetPercent,
    }),
  );

  const { expenses } = summary;
  if (!expenses.groups.length && expenses.total === 0) return allocations;

  const percents = expenses.groups
    .map((group) => group.budgetPercent)
    .filter((percent): percent is number => percent != null);

  return [
    ...allocations,
    {
      key: EXPENSES_ROW_KEY,
      kind: PlanTargetKind.Expenses,
      name: null,
      real: expenses.total,
      budgetPercent: percents.length
        ? percents.reduce((sum, percent) => sum + percent, 0)
        : null,
    },
  ];
};

const statusOf = (
  kind: PlanTargetKind,
  real: number,
  target: number | null,
  percent: number | null,
): PlanTargetStatus => {
  if (target == null) return PlanTargetStatus.NoTarget;
  if (kind !== PlanTargetKind.Expenses) {
    if (real >= target) return PlanTargetStatus.Reached;
    // Nothing yet (e.g. a month that hasn't started): "on track" misleads
    if (real <= 0) return PlanTargetStatus.Pending;
    return PlanTargetStatus.OnTrack;
  }
  // Zero target (no expense group with a percent): any expense passes it
  if (percent == null)
    return real > 0 ? PlanTargetStatus.Exceeded : PlanTargetStatus.Ok;
  if (percent > 100) return PlanTargetStatus.Exceeded;
  if (percent >= EXPENSES_WARNING_PERCENT) return PlanTargetStatus.Warning;
  return PlanTargetStatus.Ok;
};

const rowOf = (
  key: string,
  kind: PlanTargetKind,
  name: string | null,
  real: number,
  target: number | null,
): PlanTargetRowType => {
  const percent = target != null && target > 0 ? (real * 100) / target : null;
  return {
    key,
    kind,
    name,
    real,
    target,
    percentOfTarget: percent,
    status: statusOf(kind, real, target, percent),
  };
};

/**
 * The period's rows against the income target: each line's target is the
 * income target × its percent. Same figures as the phone's dialog.
 */
export const planTargetsOf = (
  incomeTarget: number | null,
  summary: MonthSummaryDto,
): PlanTargetsType => {
  const rows = [
    rowOf(
      INCOME_ROW_KEY,
      PlanTargetKind.Income,
      null,
      summary.income.total,
      incomeTarget,
    ),
    ...planLinesOf(summary).map((line) =>
      rowOf(
        line.key,
        line.kind,
        line.name,
        line.real,
        incomeTarget != null && line.budgetPercent != null
          ? (incomeTarget * line.budgetPercent) / 100
          : null,
      ),
    ),
  ];
  return { rows, overall: overallOf(incomeTarget, rows) };
};

const overallOf = (
  incomeTarget: number | null,
  rows: PlanTargetRowType[],
): PlanOverallStatus => {
  if (incomeTarget == null) return PlanOverallStatus.NoTarget;
  const expenses = rows
    .filter((row) => row.kind === PlanTargetKind.Expenses)
    .map((row) => row.status);
  if (expenses.includes(PlanTargetStatus.Exceeded))
    return PlanOverallStatus.Exceeded;
  if (expenses.includes(PlanTargetStatus.Warning))
    return PlanOverallStatus.Warning;
  return PlanOverallStatus.Ok;
};

export const monthTargetOf = (
  targets: IncomeTargetDto[] | undefined,
  month: PlanMonthType,
): IncomeTargetDto | null =>
  targets?.find(
    (target) => target.year === month.year && target.month === month.month,
  ) ?? null;

/**
 * Year target up to the month: the sum of January..month targets, the same
 * window as the real figures. A month without one counts zero; null if none
 * of those months has one.
 */
export const yearTargetOf = (
  targets: IncomeTargetDto[] | undefined,
  upTo: PlanMonthType,
): number | null => {
  const months = (targets ?? []).filter(
    (target) => target.year === upTo.year && target.month <= upTo.month,
  );
  return months.length
    ? months.reduce((sum, target) => sum + target.amount, 0)
    : null;
};

const monthIndex = (value: PlanMonthType) => value.year * 12 + value.month - 1;

/** The last month a target can be set: a year from now. */
export const lastTargetMonth = (now: Date = new Date()): PlanMonthType => {
  const index =
    now.getFullYear() * 12 + now.getMonth() + MAX_FUTURE_TARGET_MONTHS;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
};

export const canGoToNextMonth = (
  month: PlanMonthType,
  now: Date = new Date(),
): boolean => monthIndex(month) < monthIndex(lastTargetMonth(now));

/** Accepts comma or dot as the decimal mark. */
export const parseTargetAmount = (value: string): number | null => {
  const trimmed = value.trim().replace(",", ".");
  if (!trimmed) return null;
  const amount = Number(trimmed);
  return Number.isFinite(amount) ? amount : null;
};
