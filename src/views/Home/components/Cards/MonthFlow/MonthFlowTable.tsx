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
  getCategoryAmount,
  getCategoryProfit,
  getCategorySavingsRate,
  getCategorySpendingRate,
  getCategoryTotals,
  getFlowTotals,
  getSavingsRate,
  getSpendingRate,
  getCategoryIncome,
  getCategoryOutflow,
  monthKeyOf,
} from "./utils";

const SUMMARY_KEY = "_pages:home.dashboard.monthSummary";

/** The chart's figures, the chosen (latest) month on top. */
export const MonthFlowTable = (props: MonthFlowTablePropsType) => {
  const {
    months,
    currency,
    columns,
    showSavingsRate,
    showSpendingRate,
    showTotals,
  } = props;
  const { t, i18n } = useTranslation();
  const newestFirst = months.map((_, i) => months[months.length - 1 - i]);

  if (columns?.length) {
    const totals = getCategoryTotals(
      months,
      columns.map((column) => column.categoryId),
    );
    return (
      <table className="month-flow-table">
        <thead>
          <tr>
            <th scope="col">{t(`${MONTH_FLOW_KEY}.monthColumn`)}</th>
            {columns.map((column) => (
              <th scope="col" key={column.categoryId}>
                {column.label}
              </th>
            ))}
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
          {newestFirst.map((flow) => {
            const profit = getCategoryProfit(flow);
            return (
              <tr key={monthKeyOf(flow)}>
                <th scope="row">
                  {formatMonthLabel(monthKeyOf(flow), i18n.language)}
                </th>
                {columns.map((column) => (
                  <td key={column.categoryId}>
                    <Money
                      amount={getCategoryAmount(flow, column.categoryId)}
                      currency={currency}
                    />
                  </td>
                ))}
                <td
                  className={classNames(
                    Math.round(profit * 100) < 0 && "month-flow-loss",
                  )}
                >
                  <Money amount={profit} currency={currency} />
                </td>
                {showSavingsRate && (
                  <td
                    className={classNames(
                      Math.round(profit * 100) < 0 && "month-flow-loss",
                    )}
                  >
                    {formatRate(getCategorySavingsRate(flow), i18n.language)}
                  </td>
                )}
                {showSpendingRate && (
                  <td
                    className={classNames(
                      Math.round(getCategoryOutflow(flow) * 100) >
                        Math.round(getCategoryIncome(flow) * 100) &&
                        "month-flow-loss",
                    )}
                  >
                    {formatRate(getCategorySpendingRate(flow), i18n.language)}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
        {showTotals && (
          <tfoot>
            <tr>
              <th scope="row">{t(`${SUMMARY_KEY}.total`)}</th>
              {columns.map((column) => (
                <td key={column.categoryId}>
                  <Money
                    amount={totals.byCategory[column.categoryId] ?? 0}
                    currency={currency}
                  />
                </td>
              ))}
              <td
                className={classNames(
                  Math.round(totals.profit * 100) < 0 && "month-flow-loss",
                )}
              >
                <Money amount={totals.profit} currency={currency} />
              </td>
              {showSavingsRate && <td />}
              {showSpendingRate && <td />}
            </tr>
          </tfoot>
        )}
      </table>
    );
  }

  const flowTotals = getFlowTotals(months);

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
      {showTotals && (
        <tfoot>
          <tr>
            <th scope="row">{t(`${SUMMARY_KEY}.total`)}</th>
            <td>
              <Money amount={flowTotals.income} currency={currency} />
            </td>
            <td>
              <Money amount={flowTotals.allocations} currency={currency} />
            </td>
            <td>
              <Money amount={flowTotals.expenses} currency={currency} />
            </td>
            <td
              className={classNames(
                Math.round(flowTotals.profit * 100) < 0 && "month-flow-loss",
              )}
            >
              <Money amount={flowTotals.profit} currency={currency} />
            </td>
            {showSavingsRate && <td />}
            {showSpendingRate && <td />}
          </tr>
        </tfoot>
      )}
    </table>
  );
};
