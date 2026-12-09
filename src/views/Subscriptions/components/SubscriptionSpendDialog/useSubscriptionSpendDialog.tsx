import { useCallback, useState } from "react";

import { RenewalRangePreset } from "lib";

import type { SpendPeriod } from "./types";

export const useSubscriptionSpendDialog = () => {
  const [open, setOpen] = useState(false);
  const [period, setPeriod] = useState<SpendPeriod>(
    RenewalRangePreset.CurrentMonth,
  );

  const openDialog = useCallback((initialPeriod?: SpendPeriod) => {
    if (initialPeriod) setPeriod(initialPeriod);
    setOpen(true);
  }, []);
  const closeDialog = useCallback(() => setOpen(false), []);

  return { open, period, onPeriodChange: setPeriod, openDialog, closeDialog };
};
