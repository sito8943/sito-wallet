import { useTranslation } from "react-i18next";

// @sito/dashboard
import { ArrayChip, Chip } from "@sito/dashboard";

// lib
import { TransactionType } from "lib";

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
      {account && <Chip text={<p>{account.name}</p>} />}
      {categories.map((category) => (
        <Chip key={category.id} text={<p>{category.name}</p>} />
      ))}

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
