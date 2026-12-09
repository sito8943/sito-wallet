import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

// hooks
import {
  IncomeTargetsQueryKeys,
  useIncomeTargets,
  useMonthSummary,
} from "hooks";

// providers
import { useManager } from "providers";

// lib
import { MonthSummaryPeriod } from "lib";
import type { IncomeTargetDto, SetIncomeTargetDto } from "lib";

// utils
import {
  getCurrentMonth,
  shiftMonth,
} from "../../../components/Cards/MonthSummary/utils";
import {
  canGoToNextMonth,
  lastTargetMonth,
  monthIndex,
  monthKey,
  monthTargetOf,
  planTargetsOf,
  readClearedMonths,
  readRepeatTarget,
  releaseClearedMonthsAfter,
  repeatForward,
  repeatLatestInto,
  setMonthCleared,
  writeRepeatTarget,
  yearTargetOf,
  yearsBetween,
} from "./utils";

// types
import { PlanTargetsScope, type PlanMonthType } from "./types";

/**
 * "Finanzas del mes": the month's income target and the plan rows against
 * it. Fetches only while `open`; the summary is the month-summary card's
 * query, so a card on the same month shares it. "Repeat every month" is a
 * device setting, like on the phone; the targets it writes are shared.
 */
export function usePlanTargets(open: boolean) {
  const manager = useManager();
  const queryClient = useQueryClient();
  const [month, setMonth] = useState<PlanMonthType>(() => getCurrentMonth());
  const [scope, setScope] = useState(PlanTargetsScope.Month);
  const [repeat, setRepeat] = useState(readRepeatTarget);
  const isYear = scope === PlanTargetsScope.Year;

  const targets = useIncomeTargets(month.year, open);
  const summary = useMonthSummary(
    {
      ...month,
      period: isYear ? MonthSummaryPeriod.Ytd : MonthSummaryPeriod.Month,
    },
    { enabled: open, keepPrevious: true },
  );

  const monthTarget = targets.isPlaceholderData
    ? null
    : monthTargetOf(targets.data, month);
  const plan = useMemo(() => {
    if (!summary.data || !targets.data) return null;
    const goal = isYear
      ? yearTargetOf(targets.data, month)
      : (monthTarget?.amount ?? null);
    return planTargetsOf(goal, summary.data);
  }, [summary.data, targets.data, isYear, month, monthTarget]);

  /** Targets of every year from `from` to `until`, fresh from the server. */
  const loadTargets = async (from: number, until: number) => {
    const years = await Promise.all(
      yearsBetween(from, until).map((year) =>
        queryClient.fetchQuery({
          ...IncomeTargetsQueryKeys.year(year),
          queryFn: () => manager.IncomeTargets.getYear(year),
        }),
      ),
    );
    return years.flat();
  };

  /** Writes one by one: at most 13, and the backend upserts each month. */
  const writeAll = async (writes: SetIncomeTargetDto[]) => {
    for (const write of writes) await manager.IncomeTargets.set(write);
  };

  /** Copies `from`'s target forward, as far as a target can be set. */
  const fillForward = async (
    from: PlanMonthType,
    replacing: number | null,
    known?: IncomeTargetDto,
  ) => {
    const until = lastTargetMonth();
    const loaded = await loadTargets(from.year - 1, until.year);
    // The just-saved target may not be in a fresh read yet
    const all = known
      ? [
          ...loaded.filter((target) => monthKey(target) !== monthKey(known)),
          known,
        ]
      : loaded;
    await writeAll(
      repeatForward({
        targets: all,
        from,
        until,
        notBefore: getCurrentMonth(),
        skip: readClearedMonths(),
        replacing,
      }),
    );
  };

  const invalidate = () =>
    queryClient.invalidateQueries(IncomeTargetsQueryKeys.all());

  const save = useMutation({
    mutationFn: async (amount: number) => {
      const currency = summary.data?.baseCurrency;
      if (!currency) return;
      const previous = monthTarget?.amount ?? null;
      const id = await manager.IncomeTargets.set({
        ...month,
        amount,
        // The summary's currency, like the phone
        currencyId: currency.id,
      });
      setMonthCleared(month, false);
      if (!repeat) return;
      // Next months take it now (and the ones that were a copy change too)
      releaseClearedMonthsAfter(month);
      await fillForward(month, previous, {
        id,
        ...month,
        amount,
        currency: { ...currency },
      });
    },
    onSettled: invalidate,
  });

  const clear = useMutation({
    mutationFn: async (id: number) => {
      // Mark first: otherwise the repeat would put it back
      setMonthCleared(month, true);
      await manager.IncomeTargets.remove(id);
    },
    onSettled: invalidate,
  });

  const toggleRepeat = useMutation({
    mutationFn: async (enabled: boolean) => {
      writeRepeatTarget(enabled);
      setRepeat(enabled);
      if (!enabled) return;
      // Fills the next months right away, not when each one is opened
      releaseClearedMonthsAfter(month);
      await fillForward(month, null);
    },
    onSettled: invalidate,
  });

  // Opening a current or future month without a target copies the latest
  // earlier one. Past months and months emptied by hand stay as they are.
  const attempted = useRef(new Set<string>());
  const targetsReady =
    open && !!targets.data && !targets.isPlaceholderData && !targets.isFetching;
  useEffect(() => {
    if (!repeat || !targetsReady || monthTarget) return;
    const key = monthKey(month);
    if (
      monthIndex(month) < monthIndex(getCurrentMonth()) ||
      readClearedMonths().has(key) ||
      attempted.current.has(key)
    )
      return;
    attempted.current.add(key);
    // The latest target may be in the year before
    void loadTargets(month.year - 1, month.year)
      .then((all) => repeatLatestInto(all, month))
      .then((write) => (write ? manager.IncomeTargets.set(write) : null))
      .then((written) => (written != null ? invalidate() : undefined))
      .catch(() => undefined);
    // loadTargets/invalidate are recreated each render; the inputs above decide
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repeat, targetsReady, monthTarget, month]);

  const goTo = (next: PlanMonthType) => {
    setMonth(next);
    save.reset();
    clear.reset();
    toggleRepeat.reset();
  };

  return {
    month,
    scope,
    setScope,
    monthTarget,
    plan,
    currency: summary.data?.baseCurrency ?? null,
    isLoading: !plan && (summary.isLoading || targets.isLoading),
    /** Another month is loading while the previous one stays on screen. */
    isRefreshing: summary.isPlaceholderData || targets.isPlaceholderData,
    isError: summary.isError || targets.isError,
    canGoNext: canGoToNextMonth(month),
    previousMonth: () => goTo(shiftMonth(month, -1)),
    nextMonth: () => goTo(shiftMonth(month, 1)),
    /** Back to the current month and scope when the dialog closes. */
    reset: () => {
      goTo(getCurrentMonth());
      setScope(PlanTargetsScope.Month);
    },
    repeat,
    toggleRepeat,
    save,
    clear,
  };
}
