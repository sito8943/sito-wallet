import { useTranslation } from "react-i18next";

// @sito/dashboard
import { ArrayChip } from "@sito/dashboard";

// lib
import type { CommonAccountDto, CommonTransactionCategoryDto } from "lib";

import "../styles.css";

type ActiveFiltersPropsType = {
  accounts: CommonAccountDto[];
  excludedCategories: CommonTransactionCategoryDto[];
  clearAccounts: () => void;
  clearExcludedCategories: () => void;
};

export const ActiveFilters = (props: ActiveFiltersPropsType) => {
  const {
    accounts,
    excludedCategories,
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
      {!!excludedCategories.length && (
        <ArrayChip
          id="excludedCategories"
          text={t("_entities:transaction.typeResume.excludedCategories.label")}
          items={excludedCategories}
          onClearFilter={() => clearExcludedCategories()}
        />
      )}
    </div>
  );
};
