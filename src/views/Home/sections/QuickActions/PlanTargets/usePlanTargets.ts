import { useMemo, useState } from "react";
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

// utils
import {
  getCurrentMonth,
  shiftMonth,
} from "../../../components/Cards/MonthSummary/utils";
import {
  canGoToNextMonth,
  monthTargetOf,
  planTargetsOf,
  yearTargetOf,
} from "./utils";

// types
import { PlanTargetsScope, type PlanMonthType } from "./types";

/**
 * "Finanzas del mes": the month's income target and the plan rows against
 * it. Fetches only while `open`; the summary is the month-summary card's
 * query, so a card on the same month shares it.
 */
export function usePlanTargets(open: boolean) {
  const manager = useManager();
  const queryClient = useQueryClient();
  const [month, setMonth] = useState<PlanMonthType>(() => getCurrentMonth());
  const [scope, setScope] = useState(PlanTargetsScope.Month);
  const isYear = scope === PlanTargetsScope.Year;

  const targets = useIncomeTargets(month.year, open);
  const summary = useMonthSummary(
    {
      ...month,
      period: isYear ? MonthSummaryPeriod.Ytd : MonthSummaryPeriod.Month,
    },
    open,
  );

  const monthTarget = monthTargetOf(targets.data, month);
  const plan = useMemo(() => {
    if (!summary.data || targets.isLoading) return null;
    const goal = isYear
      ? yearTargetOf(targets.data, month)
      : (monthTarget?.amount ?? null);
    return planTargetsOf(goal, summary.data);
  }, [
    summary.data,
    targets.data,
    targets.isLoading,
    isYear,
    month,
    monthTarget,
  ]);

  const invalidate = () =>
    queryClient.invalidateQueries(IncomeTargetsQueryKeys.all());

  const save = useMutation({
    mutationFn: (amount: number) =>
      manager.IncomeTargets.set({
        ...month,
        amount,
        // The summary's currency, like the phone
        currencyId: summary.data?.baseCurrency?.id ?? 0,
      }),
    onSuccess: invalidate,
  });

  const clear = useMutation({
    mutationFn: (id: number) => manager.IncomeTargets.remove(id),
    onSuccess: invalidate,
  });

  const goTo = (next: PlanMonthType) => {
    setMonth(next);
    save.reset();
    clear.reset();
  };

  return {
    month,
    scope,
    setScope,
    monthTarget,
    plan,
    currency: summary.data?.baseCurrency ?? null,
    isLoading: summary.isLoading || targets.isLoading,
    isError: summary.isError || targets.isError,
    canGoNext: canGoToNextMonth(month),
    previousMonth: () => goTo(shiftMonth(month, -1)),
    nextMonth: () => goTo(shiftMonth(month, 1)),
    /** Back to the current month and scope when the dialog closes. */
    reset: () => {
      goTo(getCurrentMonth());
      setScope(PlanTargetsScope.Month);
    },
    save,
    clear,
  };
}
