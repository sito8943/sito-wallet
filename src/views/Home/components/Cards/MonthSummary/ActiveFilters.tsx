import { useTranslation } from "react-i18next";

// @sito/dashboard-app
import { Chip } from "@sito/dashboard-app";

// lib
import { MonthSummaryPeriod } from "lib";

// types
import type { ActiveFiltersPropsType } from "./types";

// utils
import { capitalize, formatMonthName, resolveMonth } from "./utils";

import "../styles.css";

export const ActiveFilters = (props: ActiveFiltersPropsType) => {
  const {
    groupNames = [],
    categoryNames = [],
    accountsInOwnCurrency,
    view,
    period,
    month,
    hidePeriod,
  } = props;
  const { t, i18n } = useTranslation();

  const monthName = formatMonthName(resolveMonth(month), i18n.language);
  const periodLabel =
    period === MonthSummaryPeriod.Month
      ? capitalize(monthName)
      : period === MonthSummaryPeriod.Ytd
        ? t("_pages:home.dashboard.monthSummary.ytdUntil", {
            month: monthName,
          })
        : `${capitalize(monthName)} · ${t(
            `_pages:home.dashboard.monthSummary.periods.${period}`,
          )}`;

  return (
    <div className="dashboard-card-active-filters">
      {hidePeriod ? null : <Chip text={<p>{periodLabel}</p>} />}
      {[...groupNames, ...categoryNames].map((name) => (
        <Chip key={name} text={<p>{name}</p>} />
      ))}
      {accountsInOwnCurrency && view !== "CATEGORIES" ? (
        <Chip
          text={
            <p>{t("_pages:home.dashboard.monthSummary.ownCurrencyBadge")}</p>
          }
        />
      ) : null}
    </div>
  );
};
