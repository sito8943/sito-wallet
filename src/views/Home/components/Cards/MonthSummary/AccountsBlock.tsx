import { useTranslation } from "react-i18next";

// components
import { Money } from "components";

// types
import type { MonthSummaryAccountsPropsType } from "./types";

export const AccountsBlock = (props: MonthSummaryAccountsPropsType) => {
  const { data, ownCurrency } = props;
  const { t } = useTranslation();

  if (!data.accounts.length) return null;

  return (
    <section className="month-summary-section">
      <h4 className="month-summary-section-title">
        <span>{t("_pages:home.dashboard.monthSummary.accounts")}</span>
      </h4>
      <ul className="month-summary-list">
        {data.accounts.map((account) => (
          <li key={account.accountId} className="month-summary-row">
            <span className="month-summary-row-name">{account.name}</span>
            <span className="month-summary-row-total">
              <Money
                amount={Math.abs(
                  ownCurrency ? account.closingInOwnCurrency : account.closing,
                )}
                currency={ownCurrency ? account.currency : data.baseCurrency}
              />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};
