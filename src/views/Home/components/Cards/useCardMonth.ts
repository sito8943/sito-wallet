import { useMemo } from "react";

import { MonthSummaryPeriod } from "lib";

import type {
  MonthSummaryMonthChoiceType,
  MonthSummaryMonthType,
} from "./MonthSummary/types";
import {
  isCurrentOrFutureMonth,
  resolveMonth,
  shiftMonth,
  toFilters,
} from "./MonthSummary/utils";
import { isMonthValue, usePersistedCardState } from "./usePersistedCardState";

/**
 * Month of a month-based chart card: the configured one, or the in-card
 * navigator's (kept across reloads; back to the configured one when the
 * card config changes).
 */
export const useCardMonth = (
  cardId: number,
  configMonth: MonthSummaryMonthChoiceType,
  showPicker: boolean,
) => {
  const [pickerMonth, setPickerMonth] =
    usePersistedCardState<MonthSummaryMonthType>(
      cardId,
      "month",
      configMonth,
      () => resolveMonth(configMonth),
      isMonthValue,
    );

  const filters = useMemo(
    () =>
      toFilters(
        showPicker ? pickerMonth : resolveMonth(configMonth),
        MonthSummaryPeriod.Month,
      ),
    [showPicker, pickerMonth, configMonth],
  );

  return {
    filters,
    navigator: {
      value: pickerMonth,
      canGoNext: !isCurrentOrFutureMonth(pickerMonth),
      onPrevious: () => setPickerMonth(shiftMonth(pickerMonth, -1)),
      onNext: () => setPickerMonth(shiftMonth(pickerMonth, 1)),
    },
  };
};
