import { useTranslation } from "react-i18next";

// @sito/dashboard-app
import { Chip } from "@sito/dashboard-app";

// types
import type { ActiveFiltersPropsType } from "./types";

import "../styles.css";

export const ActiveFilters = (props: ActiveFiltersPropsType) => {
  const { accountsInOwnCurrency, view } = props;
  const { t } = useTranslation();

  if (!accountsInOwnCurrency || view === "CATEGORIES") return null;

  return (
    <div className="dashboard-card-active-filters">
      <Chip
        text={<p>{t("_pages:home.dashboard.monthSummary.ownCurrencyBadge")}</p>}
      />
    </div>
  );
};
