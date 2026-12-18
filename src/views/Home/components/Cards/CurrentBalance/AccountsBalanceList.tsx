import { useTranslation } from "react-i18next";

// @sito/ui
import { Skeleton } from "@sito/ui";

// components
import { Money } from "components";

// types
import type { AccountsBalanceListPropsType } from "./types";

import "../styles.css";

export const AccountsBalanceList = (props: AccountsBalanceListPropsType) => {
  const { accounts, isLoading } = props;
  const { t } = useTranslation();

  if (isLoading && accounts.length === 0)
    return (
      <Skeleton
        variant="rows"
        count={3}
        label={t("_accessibility:loading.balances")}
      />
    );

  if (accounts.length === 0)
    return (
      <p className="card-empty">
        {t("_pages:home.dashboard.currentBalance.noAccounts")}
      </p>
    );

  return (
    <ul className="current-balance-list">
      {accounts.map((account) => (
        <li key={account.id} className="current-balance-row">
          <span className="current-balance-row-name">{account.name}</span>
          <span className="current-balance-row-amount poppins">
            <Money amount={account.balance} currency={account.currency} />
          </span>
        </li>
      ))}
    </ul>
  );
};
