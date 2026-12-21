import { useTranslation } from "react-i18next";

// @sito/dashboard
import { classNames } from "@sito/dashboard";

// components
import { Money } from "components";

// types
import type { MonthFlowTablePropsType } from "./types";

// constants
import { MONTH_FLOW_KEY } from "./constants";

// utils
import { formatMonthLabel } from "../SavingsProjection/utils";
import {
  formatRate,
  getSavingsRate,
  getSpendingRate,
  monthKeyOf,
} from "./utils";

const SUMMARY_KEY = "_pages:home.dashboard.monthSummary";

/** The chart's figures, the chosen (latest) month on top. */
export const MonthFlowTable = (props: MonthFlowTablePropsType) => {
  const { months, currency, showSavingsRate, showSpendingRate } = props;
  const { t, i18n } = useTranslation();
  const newestFirst = months.map((_, i) => months[months.length - 1 - i]);

  return (
    <table className="month-flow-table">
      <thead>
        <tr>
          <th scope="col">{t(`${MONTH_FLOW_KEY}.monthColumn`)}</th>
          <th scope="col">{t(`${SUMMARY_KEY}.sections.income`)}</th>
          <th scope="col">{t(`${SUMMARY_KEY}.sections.allocations`)}</th>
          <th scope="col">{t(`${SUMMARY_KEY}.sections.expenses`)}</th>
          <th scope="col">{t(`${SUMMARY_KEY}.profit`)}</th>
          {showSavingsRate && (
            <th scope="col">{t(`${MONTH_FLOW_KEY}.savingsRateColumn`)}</th>
          )}
          {showSpendingRate && (
            <th scope="col">{t(`${MONTH_FLOW_KEY}.spendingRateColumn`)}</th>
          )}
        </tr>
      </thead>
      <tbody>
        {newestFirst.map((flow) => (
          <tr key={monthKeyOf(flow)}>
            <th scope="row">
              {formatMonthLabel(monthKeyOf(flow), i18n.language)}
            </th>
            <td>
              <Money amount={flow.income} currency={currency} />
            </td>
            <td>
              <Money amount={flow.allocations} currency={currency} />
            </td>
            <td>
              <Money amount={flow.expenses} currency={currency} />
            </td>
            <td
              className={classNames(
                Math.round(flow.profit * 100) < 0 && "month-flow-loss",
              )}
            >
              <Money amount={flow.profit} currency={currency} />
            </td>
            {showSavingsRate && (
              <td
                className={classNames(
                  Math.round(flow.profit * 100) < 0 && "month-flow-loss",
                )}
              >
                {formatRate(getSavingsRate(flow), i18n.language)}
              </td>
            )}
            {showSpendingRate && (
              <td
                className={classNames(
                  Math.round(flow.expenses * 100) >
                    Math.round(flow.income * 100) && "month-flow-loss",
                )}
              >
                {formatRate(getSpendingRate(flow), i18n.language)}
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
};
