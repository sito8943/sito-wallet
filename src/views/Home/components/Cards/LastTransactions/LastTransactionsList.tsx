import { useTranslation } from "react-i18next";

// @sito/dashboard-app
import { classNames } from "@sito/dashboard-app";

// @sito/ui
import { Skeleton } from "@sito/ui";

// views
import { TransactionCard } from "views/Transactions";

// types
import type { LastTransactionsListPropsType } from "./types";

import "./styles.css";

export const LastTransactionsList = (props: LastTransactionsListPropsType) => {
  const { transactions, isLoading, onClick } = props;
  const { t } = useTranslation();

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
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
