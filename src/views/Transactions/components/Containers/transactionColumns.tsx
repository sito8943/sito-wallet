import type { TFunction } from "i18next";

// @sito/dashboard
import type { Option, ColumnType } from "@sito/dashboard";
import { enumToKeyValueArray, getFormattedDateTime } from "@sito/dashboard-app";
import { FilterTypes } from "@sito/dashboard";

// lib
import type { CommonTransactionCategoryDto } from "lib";
import {
  TransactionType,
  getPrimaryTransactionCategory,
  getTransactionCategories,
  getTransactionCategoryDisplayName,
} from "lib";
import type { TransactionTableRowType } from "../../types";

// components
import { ColorVignette, Money } from "components";
import { getTransferRouteLabel } from "../../utils/transferRoute";
import { TransactionCardAvatar } from "../TransactionCardAvatar";
import { TransactionRewardsPoints } from "../TransactionRewardsPoints";

import "./styles.css";

export const getTransactionTypeOptions = (t: TFunction): Option[] =>
  enumToKeyValueArray(TransactionType)?.map((item) => ({
    id: item.value,
    name: t(`_entities:transactionCategory:type.values.${item.key}`),
  }));

const getTransactionAutoTableFilterOptions = (t: TFunction): Option[] =>
  [
    {
      id: "false",
      name: t("_pages:transactions.filters.auto.values.manual"),
    },
    {
      id: "all",
      name: t("_pages:transactions.filters.auto.values.all"),
    },
    {
      id: "true",
      name: t("_pages:transactions.filters.auto.values.auto"),
    },
  ] as Option[];

export const getTransactionColumns = (
  t: TFunction,
  categories: CommonTransactionCategoryDto[],
  onCategoryClick?: (id: number) => void,
): ColumnType<TransactionTableRowType>[] => {
  const renderEmpty = (value: string | undefined | null) => {
    if (value && value.length) {
      return value;
    }
    return t("_entities:base.description.empty");
  };

  return [
    {
      key: "category",
      label: t("_entities:transaction.category.label"),
      filterOptions: {
        type: FilterTypes.autocomplete,
        defaultValue: [],
        options: categories,
        placeholder: t("_entities:transaction.category.placeholder"),
      },
      renderBody: (_value: unknown, entity: TransactionTableRowType) => {
        const transactionCategories = getTransactionCategories(entity);
        if (!transactionCategories.length) return undefined;

        return transactionCategories.map((category) => {
          const displayName = getTransactionCategoryDisplayName(category, t);

          if (category.auto) return displayName;

          return onCategoryClick ? (
            <button
              key={category.id}
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onCategoryClick(category.id);
              }}
              className="transaction-table-category-button"
            >
              {category.color && <ColorVignette color={category.color} />}
              {displayName}
            </button>
          ) : (
            <p key={category.id} className="transaction-table-category-label">
              {category.color && <ColorVignette color={category.color} />}
              {displayName}
            </p>
          );
        });
        /* .join(", "); */
      },
    },
    {
      key: "amount",
      filterOptions: { type: FilterTypes.number },
      renderBody: (value: unknown, entity: TransactionTableRowType) => {
        const amount = typeof value === "number" ? value : Number(value) || 0;

        return (
          <div className="transaction-table-amount-cell">
            <p>
              <Money amount={amount} currency={entity.account?.currency} />
            </p>
            <TransactionRewardsPoints
              points={entity.rewardsPoints}
              rewardsName={entity.account?.rewardsName}
            />
          </div>
        );
      },
    },
    {
      key: "type",
      label: t("_entities:transactionCategory.type.label"),
      filterOptions: {
        multiple: false,
        type: FilterTypes.autocomplete,
        placeholder: t("_entities:transactionCategory.type.placeholder"),
        options: getTransactionTypeOptions(t),
      },
      renderBody: (_: unknown, entity: TransactionTableRowType) => (
        <div className="transaction-table-type-cell">
          <TransactionCardAvatar
            type={
              getPrimaryTransactionCategory(entity)?.type ?? TransactionType.In
            }
            purchaseProvider={entity.purchaseProvider}
            compact
          />
        </div>
      ),
    },
    {
      key: "description",
      label: t("_entities:base.description.label"),
      filterOptions: {
        type: FilterTypes.text,
        placeholder: t("_entities:base.description.placeholder"),
      },
      renderBody: (_value: unknown, entity: TransactionTableRowType) => (
        <span className="transaction-table-description">
          {getTransferRouteLabel(entity, t) ??
            (entity.auto
              ? t("_entities:transactionCategory.name.init")
              : renderEmpty(entity.description))}
        </span>
      ),
    },
    {
      key: "auto",
      label: t("_entities:transaction.auto.label"),
      filterOptions: {
        type: FilterTypes.select,
        defaultValue: "false",
        options: getTransactionAutoTableFilterOptions(t),
        label: t("_entities:transaction.auto.label"),
      },
      display: "none",
      renderBody: () => "",
    },
    {
      key: "date",
      filterOptions: { type: FilterTypes.date },
      renderBody: (_value: unknown, entity: TransactionTableRowType) => (
        <p>{getFormattedDateTime(entity.date ?? undefined)}</p>
      ),
    },
  ];
};
