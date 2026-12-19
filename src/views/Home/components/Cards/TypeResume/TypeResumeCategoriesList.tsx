import { useTranslation } from "react-i18next";

// @sito/dashboard-app
import { Empty } from "@sito/dashboard-app";

import { TypeResumeCategoryItem } from "./TypeResumeCategoryItem";

// types
import type { TypeResumeCategoriesListPropsType } from "./types";

import "../styles.css";

export const TypeResumeCategoriesList = (
  props: TypeResumeCategoriesListPropsType,
) => {
  const {
    categories,
    total,
    accountId,
    accountIds,
    currencyName,
    currencySymbol,
    startDate,
    endDate,
    transactionType,
    excludedCategoryIds,
    expandedCategoryId,
    onToggle,
    onTransactionClick,
    onTransactionContextMenu,
  } = props;
  const { t } = useTranslation();

  if (categories.length === 0)
    return (
      <Empty
        message={t("_pages:home.dashboard.transactionTypeResume.details.empty")}
      />
    );

  return (
    <ul className="type-resume-dialog-list">
      {categories.map((category) => (
        <TypeResumeCategoryItem
          key={category.id}
          category={category}
          open={expandedCategoryId === category.id}
          onToggle={() => onToggle(category.id)}
          total={total}
          accountId={accountId}
          accountIds={accountIds}
          currencyName={currencyName}
          currencySymbol={currencySymbol}
          startDate={startDate}
          endDate={endDate}
          transactionType={transactionType}
          excludedCategoryIds={excludedCategoryIds}
          onTransactionClick={onTransactionClick}
          onTransactionContextMenu={onTransactionContextMenu}
        />
      ))}
    </ul>
  );
};
