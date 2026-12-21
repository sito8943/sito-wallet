import { useTranslation } from "react-i18next";

// @sito/dashboard
import { ArrayChip } from "@sito/dashboard";

// lib
import type { CommonAccountDto, CommonTransactionCategoryDto } from "lib";

import { MONTH_FLOW_KEY } from "./constants";

import "../styles.css";

type ActiveFiltersPropsType = {
  accounts: CommonAccountDto[];
  excludedCategories: CommonTransactionCategoryDto[];
  /** By-category mode: the picked categories/groups. */
  categories: CommonTransactionCategoryDto[];
  byType: boolean;
  clearCategories: () => void;
  clearAccounts: () => void;
  clearExcludedCategories: () => void;
};

export const ActiveFilters = (props: ActiveFiltersPropsType) => {
  const {
    accounts,
    excludedCategories,
    categories,
    byType,
    clearCategories,
    clearAccounts,
    clearExcludedCategories,
  } = props;
  const { t } = useTranslation();

  return (
    <div className="dashboard-card-active-filters">
      {!!accounts.length && (
        <ArrayChip
          id="account"
          text={t("_entities:entities.account.plural")}
          items={accounts}
          onClearFilter={() => clearAccounts()}
        />
      )}
      {byType && !!excludedCategories.length && (
        <ArrayChip
          id="excludedCategories"
          text={t("_entities:transaction.typeResume.excludedCategories.label")}
          items={excludedCategories}
          onClearFilter={() => clearExcludedCategories()}
        />
      )}
      {!byType && !!categories.length && (
        <ArrayChip
          id="categories"
          text={t(`${MONTH_FLOW_KEY}.categoriesLabel`)}
          items={categories}
          onClearFilter={() => clearCategories()}
        />
      )}
    </div>
  );
};
