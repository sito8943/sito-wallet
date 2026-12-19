import { useCallback } from "react";
import { useTranslation } from "react-i18next";

// @sito/dashboard
import { classNames } from "@sito/dashboard";

// @sito/dashboard-app
import { ConfirmationDialog } from "@sito/dashboard-app";

// @sito/ui
import { Skeleton } from "@sito/ui";

// views
import {
  TransactionCard,
  TransactionContextMenu,
  useDeleteTransactionDialog,
  useTransactionContextMenu,
} from "views/Transactions";

// types
import type { LastTransactionsListPropsType } from "./types";

import "./styles.css";

export const LastTransactionsList = (props: LastTransactionsListPropsType) => {
  const { transactions, isLoading, onClick } = props;
  const { t } = useTranslation();

  const deleteTransaction = useDeleteTransactionDialog();
  const openDeleteTransaction = deleteTransaction.onClick;
  const handleDelete = useCallback(
    (transactionId: number) => openDeleteTransaction([transactionId]),
    [openDeleteTransaction],
  );
  const contextMenu = useTransactionContextMenu({ onDelete: handleDelete });

  return (
    <div className="last-transactions-content">
      {isLoading && transactions.length === 0 ? (
        <Skeleton
          variant="rows"
          count={3}
          label={t("_accessibility:loading.transactions")}
        />
      ) : transactions.length === 0 ? (
        <p className="card-empty">
          {t("_pages:home.dashboard.lastTransactions.empty")}
        </p>
      ) : (
        <ul className="last-transactions-list">
          {transactions.map((transaction, index) => (
            <li
              key={transaction.id}
              className={classNames(
                "last-transactions-row",
                index === transactions.length - 1 &&
                  "last-transactions-row--faded",
              )}
            >
              <TransactionCard
                {...transaction}
                actions={[]}
                onClick={onClick}
                onOpenContextMenu={contextMenu.openMenu}
              />
            </li>
          ))}
        </ul>
      )}
      <TransactionContextMenu {...contextMenu.menuProps} />
      <ConfirmationDialog {...deleteTransaction} />
    </div>
  );
};
