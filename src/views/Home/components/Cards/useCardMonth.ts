import { useMemo, useState } from "react";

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

/**
 * Month of a month-based chart card: the configured one, or the in-card
 * navigator's (not persisted; back to the configured one when it changes).
 */
export const useCardMonth = (
  configMonth: MonthSummaryMonthChoiceType,
  showPicker: boolean,
) => {
  const [pickerKey, setPickerKey] = useState(configMonth);
  const [pickerMonth, setPickerMonth] = useState<MonthSummaryMonthType>(() =>
    resolveMonth(configMonth),
  );
  if (pickerKey !== configMonth) {
    setPickerKey(configMonth);
    setPickerMonth(resolveMonth(configMonth));
  }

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
      onPrevious: () => setPickerMonth((v) => shiftMonth(v, -1)),
      onNext: () => setPickerMonth((v) => shiftMonth(v, 1)),
    },
  };
};
