import { useTranslation } from "react-i18next";

// @sito/dashboard
import { Chip } from "@sito/dashboard";

// components
import { AccountCategoryChips } from "../ActiveFilterChips";

// types
import type { ActiveFiltersPropsType } from "./types";

import "../styles.css";

export const ActiveFilters = (props: ActiveFiltersPropsType) => {
  const {
    account,
    categories,
    excludedCategories,
    clearExcludedCategories,
    limit,
  } = props;
  const { t } = useTranslation();

  return (
    <div className="dashboard-card-active-filters">
      <Chip
        text={
          <p>
            {t("_pages:home.dashboard.lastTransactions.limitChip", { limit })}
          </p>
        }
      />
      <AccountCategoryChips
        account={account}
        categories={categories}
        excludedCategories={excludedCategories}
        clearExcludedCategories={clearExcludedCategories}
      />
    </div>
  );
};
