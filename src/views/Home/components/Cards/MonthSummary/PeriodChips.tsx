import { useTranslation } from "react-i18next";

// @sito/dashboard-app
import { classNames } from "@sito/dashboard-app";

// types
import type { MonthSummaryPeriodChipsPropsType } from "./types";

// constants
import { MONTH_SUMMARY_PERIODS } from "./constants";

export const PeriodChips = (props: MonthSummaryPeriodChipsPropsType) => {
  const { value, onChange } = props;
  const { t } = useTranslation();

  return (
    <div
      className="month-summary-chips"
      role="group"
      aria-label={t("_pages:home.dashboard.monthSummary.periodLabel")}
    >
      {MONTH_SUMMARY_PERIODS.map((period) => (
        <button
          key={period}
          type="button"
          aria-pressed={value === period}
          className={classNames(
            "month-summary-chip",
            value === period && "month-summary-chip--active",
          )}
          onClick={() => onChange(period)}
        >
          {t(`_pages:home.dashboard.monthSummary.periods.${period}`)}
        </button>
      ))}
    </div>
  );
};
