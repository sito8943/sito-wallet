import { useMemo } from "react";
import { useTranslation } from "react-i18next";

// @sito/dashboard
import type { Option } from "@sito/dashboard";

// constants
import { MONTH_SUMMARY_MONTH_CHOICES } from "../MonthSummary/constants";

const SUMMARY_KEY = "_pages:home.dashboard.monthSummary";

/** Translated "which month" choices shared by the month-based cards. */
export const useMonthOptions = () => {
  const { t } = useTranslation();

  return useMemo<Option[]>(
    () =>
      MONTH_SUMMARY_MONTH_CHOICES.map((value) => ({
        id: value,
        value: t(`${SUMMARY_KEY}.monthOptions.${value}`),
      })),
    [t],
  );
};
