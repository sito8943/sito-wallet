import type { IncomeTargetDto, MonthSummaryDto, SetIncomeTargetDto } from "lib";

import {
  EXPENSES_ROW_KEY,
  EXPENSES_WARNING_PERCENT,
  INCOME_ROW_KEY,
  CLEARED_STORAGE_KEY,
  MAX_FUTURE_TARGET_MONTHS,
  REPEAT_STORAGE_KEY,
  SAME_AMOUNT,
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
 * No expenses line when there are no expenses at all. The expenses line's
 * real percent is measured on the income, like the groups' ones.
 */
export const planLinesOf = (summary: MonthSummaryDto): PlanLineType[] => {
  const allocations: PlanLineType[] = summary.allocations.groups.map(
    (group) => ({
      key: String(group.id ?? "uncategorized"),
      kind: PlanTargetKind.Allocation,
      name: group.name,
      real: group.total,
      budgetPercent: group.budgetPercent,
      actualPercent: group.actualPercent,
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
      actualPercent: summary.income.total
        ? (expenses.total * 100) / summary.income.total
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

export const monthIndex = (value: PlanMonthType) =>
  value.year * 12 + value.month - 1;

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

const fromIndex = (index: number): PlanMonthType => ({
  year: Math.floor(index / 12),
  month: (index % 12) + 1,
});

/** "2026-12", the phone's month key. */
export const monthKey = (value: PlanMonthType): string =>
  `${value.year}-${String(value.month).padStart(2, "0")}`;

const toWrite = (
  month: PlanMonthType,
  source: IncomeTargetDto,
): SetIncomeTargetDto | null =>
  source.currency
    ? { ...month, amount: source.amount, currencyId: source.currency.id }
    : null;

/** The latest target strictly before the month, or null. */
export const latestTargetBefore = (
  targets: IncomeTargetDto[],
  month: PlanMonthType,
): IncomeTargetDto | null =>
  targets
    .filter((target) => monthIndex(target) < monthIndex(month))
    .reduce<IncomeTargetDto | null>(
      (latest, target) =>
        !latest || monthIndex(target) > monthIndex(latest) ? target : latest,
      null,
    );

/**
 * "Repeat every month" into one month: without a target it copies the
 * latest earlier one. Null when there is nothing to write.
 */
export const repeatLatestInto = (
  targets: IncomeTargetDto[],
  month: PlanMonthType,
): SetIncomeTargetDto | null => {
  if (monthTargetOf(targets, month)) return null;
  const latest = latestTargetBefore(targets, month);
  return latest ? toWrite(month, latest) : null;
};

/**
 * "Repeat every month" forward at once, like the phone: the target of
 * `from` (or the latest before it) goes into the next months up to `until`.
 *
 * - Never before `notBefore` (the current month): the past stays.
 * - Skips the months in `skip` (emptied by hand).
 * - A month with a target only changes if it was `replacing`, the amount
 *   `from` had before the edit: it was a copy. The first different one was
 *   set by hand and ends the chain.
 */
export const repeatForward = (params: {
  targets: IncomeTargetDto[];
  from: PlanMonthType;
  until: PlanMonthType;
  notBefore: PlanMonthType;
  skip: Set<string>;
  replacing?: number | null;
}): SetIncomeTargetDto[] => {
  const { targets, from, until, notBefore, skip, replacing } = params;
  const source =
    monthTargetOf(targets, from) ?? latestTargetBefore(targets, from);
  if (!source) return [];
  const writes: SetIncomeTargetDto[] = [];
  const start = Math.max(monthIndex(source) + 1, monthIndex(notBefore));
  for (let index = start; index <= monthIndex(until); index++) {
    const month = fromIndex(index);
    if (skip.has(monthKey(month))) continue;
    const live = monthTargetOf(targets, month);
    const same = (amount: number) =>
      Math.abs(amount - source.amount) < SAME_AMOUNT;
    if (live && same(live.amount) && live.currency?.id === source.currency?.id)
      continue;
    if (
      live &&
      !(replacing != null && Math.abs(live.amount - replacing) < SAME_AMOUNT)
    )
      break;
    const write = toWrite(month, source);
    if (write) writes.push(write);
  }
  return writes;
};

/** Years a forward repeat may read: the one before `from` (its source) to `until`. */
export const yearsBetween = (from: number, until: number): number[] =>
  Array.from({ length: until - from + 1 }, (_, index) => from + index);

const readStorage = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeStorage = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private mode or blocked storage: the setting just doesn't stick
  }
};

export const readRepeatTarget = (): boolean =>
  readStorage(REPEAT_STORAGE_KEY) === "true";

export const writeRepeatTarget = (value: boolean) =>
  writeStorage(REPEAT_STORAGE_KEY, String(value));

export const readClearedMonths = (): Set<string> => {
  try {
    const parsed: unknown = JSON.parse(
      readStorage(CLEARED_STORAGE_KEY) ?? "[]",
    );
    return new Set(
      Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === "string")
        : [],
    );
  } catch {
    return new Set();
  }
};

export const writeClearedMonths = (months: Set<string>) =>
  writeStorage(CLEARED_STORAGE_KEY, JSON.stringify([...months].sort()));

/** Marks or unmarks a month as emptied by hand. */
export const setMonthCleared = (month: PlanMonthType, cleared: boolean) => {
  const months = readClearedMonths();
  if (cleared) months.add(monthKey(month));
  else months.delete(monthKey(month));
  writeClearedMonths(months);
};

/** Forgets the hand-emptied marks after the month, so a repeat refills them. */
export const releaseClearedMonthsAfter = (month: PlanMonthType) => {
  const limit = monthKey(month);
  writeClearedMonths(
    new Set([...readClearedMonths()].filter((key) => key <= limit)),
  );
};
