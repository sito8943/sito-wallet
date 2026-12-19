import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";

import { Accordion } from "components";
import { classNames } from "@sito/dashboard";

import { Money } from "components";
import { useTypeResumeCategoryTransactions } from "./useTypeResumeCategoryTransactions";
import { TransactionCard } from "views/Transactions/components/TransactionCard";

import type { TypeResumeCategoryItemPropsType } from "./types";

import "../styles.css";
import { DelayedLoading } from "components/DelayedLoading";

export const TypeResumeCategoryItem = (
  props: TypeResumeCategoryItemPropsType,
) => {
  const {
    category,
    open,
    onToggle,
    total,
    accountId,
    accountIds,
    currencyName,
    currencySymbol,
    startDate,
    endDate,
    transactionType,
    excludedCategoryIds,
    onTransactionClick,
    onTransactionContextMenu,
  } = props;
  const { t } = useTranslation();

  const { data, isLoading } = useTypeResumeCategoryTransactions({
    accountId,
    accountIds,
    categoryId: category.id,
    type: transactionType,
    startDate,
    endDate,
    open,
    excludedCategoryIds,
  });

  const transactions = useMemo(() => data ?? [], [data]);
  const colorBarWidth = useMemo(() => {
    if (!total || total <= 0) return "0%";

    const percentage = (category.total / total) * 100;
    const normalized = Math.max(0, Math.min(100, percentage));
    return `${normalized}%`;
  }, [category.total, total]);

  return (
    <li className="type-resume-dialog-item">
      <button
        type="button"
        className="type-resume-dialog-trigger"
        onClick={onToggle}
        aria-expanded={open}
      >
        <div className="type-resume-dialog-item-copy">
          <p className="type-resume-dialog-item-title poppins">
            {category.name}
          </p>
          {category.color ? (
            <span
              className="type-resume-dialog-item-color base-border"
              style={{
                backgroundColor: category.color,
                width: colorBarWidth,
              }}
              aria-hidden="true"
            />
          ) : null}
        </div>
        <div className="type-resume-dialog-item-side">
          <p className="type-resume-dialog-item-amount poppins">
            <Money
              amount={category.total}
              currency={{ name: currencyName, symbol: currencySymbol }}
            />
          </p>
          <FontAwesomeIcon
            icon={faChevronDown}
            className={classNames(
              "type-resume-dialog-item-chevron",
              open && "type-resume-dialog-item-chevron--open",
            )}
          />
        </div>
      </button>
      <Accordion open={open} contentClassName="type-resume-dialog-accordion">
        {isLoading ? (
          <div className="type-resume-dialog-transactions-loading">
            <DelayedLoading />
          </div>
        ) : transactions.length === 0 ? (
          <p className="type-resume-dialog-transactions-empty">
            {t("_pages:transactions.empty")}
          </p>
        ) : (
          <ul className="type-resume-transaction-list">
            {transactions.map((transaction) => (
              <li key={transaction.id}>
                <TransactionCard
                  {...transaction}
                  actions={[]}
                  onClick={onTransactionClick}
                  onOpenContextMenu={onTransactionContextMenu}
                  compact
                />
              </li>
            ))}
          </ul>
        )}
      </Accordion>
    </li>
  );
};
