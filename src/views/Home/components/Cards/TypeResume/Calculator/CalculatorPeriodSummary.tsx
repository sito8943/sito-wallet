import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWarning } from "@fortawesome/free-solid-svg-icons";

// @sito/dashboard-app
import { classNames } from "@sito/dashboard-app";

// components
import { Money } from "components";

// utils
import { formatCalculatorPeriodEnd } from "./utils";

// types
import type { CalculatorPeriodSummaryPropsType } from "./types";

const KEY = "_pages:home.dashboard.transactionTypeResume.calculator";

/** End-of-period balance of the "until end of period" mode */
export const CalculatorPeriodSummary = (
  props: CalculatorPeriodSummaryPropsType,
) => {
  const { period, result, currency } = props;
  const { t, i18n } = useTranslation();
  const periodLabel = t(`${KEY}.periodEnd.${period}`);

  return (
    <div className="type-resume-calculator-summary">
      <p>
        {t(`${KEY}.periodFinal`, {
          period: periodLabel,
          date: formatCalculatorPeriodEnd(result.end, i18n.language),
        })}{" "}
        <strong
          className={classNames(
            "poppins",
            result.balance < 0 && "text-text-error",
          )}
        >
          <Money amount={result.balance} currency={currency} />
        </strong>
      </p>
      <p className="type-resume-calculator-period-totals">
        <span>
          {t(`${KEY}.columns.income`)}{" "}
          <span className="text-text-success">
            <Money amount={result.income} currency={currency} />
          </span>
        </span>
        <span>
          {t(`${KEY}.columns.expense`)}{" "}
          <span className="text-text-error">
            <Money amount={result.expense} currency={currency} />
          </span>
        </span>
        <span>{t(`${KEY}.daysLeft`, { count: result.daysLeft })}</span>
      </p>
      {result.balance < 0 && (
        <p className="type-resume-calculator-warning">
          <FontAwesomeIcon icon={faWarning} />
          {t(`${KEY}.periodNegative`, { period: periodLabel })}
        </p>
      )}
    </div>
  );
};
