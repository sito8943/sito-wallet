import { useTranslation } from "react-i18next";

// @sito/dashboard
import { Chip } from "@sito/dashboard";

// lib
import { TransactionType } from "lib";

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
    preset,
    type,
  } = props;
  const { t } = useTranslation();

  return (
    <div className="dashboard-card-active-filters">
      <Chip
        text={
          <p>{t(`_pages:home.dashboard.categoryAverage.presets.${preset}`)}</p>
        }
      />
      <Chip
        text={
          <p>
            {t(
              `_entities:transactionCategory.type.values.${
                type === TransactionType.In ? "In" : "Out"
              }`,
            )}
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
