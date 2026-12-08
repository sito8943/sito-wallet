import { useTranslation } from "react-i18next";

// @sito/dashboard-app
import { classNames } from "@sito/dashboard-app";

// lib
import { formatAmount } from "lib";

// types
import type { MonthSummaryWeeklyBarsPropsType } from "./types";

// utils
import { barHeightPercent } from "./utils";

export const WeeklyBars = (props: MonthSummaryWeeklyBarsPropsType) => {
  const { values, selectedWeek } = props;
  const { t, i18n } = useTranslation();
  const max = Math.max(...values.map((value) => Math.abs(value)), 0);

  return (
    <section className="month-summary-section">
      <h4 className="month-summary-section-title">
        <span>{t("_pages:home.dashboard.monthSummary.weeklyTitle")}</span>
      </h4>
      <ul className="month-summary-weeks">
        {values.map((value, index) => (
          <li
            key={index}
            className={classNames(
              "month-summary-week",
              selectedWeek === index && "month-summary-week--selected",
            )}
          >
            <span className="month-summary-week-value">
              {formatAmount(Math.abs(value), i18n.language)}
            </span>
            <span className="month-summary-week-track">
              <span
                className="month-summary-week-bar"
                style={{ height: `${barHeightPercent(value, max)}%` }}
              />
            </span>
            <span className="month-summary-week-label">
              {t("_pages:home.dashboard.monthSummary.weekLabel", {
                number: index + 1,
              })}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};
