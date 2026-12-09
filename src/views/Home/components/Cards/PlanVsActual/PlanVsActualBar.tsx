import { useTranslation } from "react-i18next";

// @sito/dashboard-app
import { classNames } from "@sito/dashboard-app";

// components
import { Money } from "components";

// types
import { PlanTargetKind } from "../../../sections/QuickActions/PlanTargets/types";
import type { PlanVsActualBarPropsType } from "./types";

// constants
import { PLAN_VS_ACTUAL_KEY } from "./constants";

// utils
import { barPercent } from "./utils";

const SUMMARY_KEY = "_pages:home.dashboard.monthSummary";

/**
 * One plan line: the real share of the income as the bar, the target as a
 * mark on it. Going over is said in words too, not only in the colour.
 */
export const PlanVsActualBar = (props: PlanVsActualBarPropsType) => {
  const { row, scale, currency } = props;
  const { t, i18n } = useTranslation();

  const name =
    row.kind === PlanTargetKind.Expenses
      ? t(`${SUMMARY_KEY}.sections.expenses`)
      : (row.name ?? t(`${SUMMARY_KEY}.uncategorized`));
  const percent = (value: number) =>
    new Intl.NumberFormat(i18n.language, {
      maximumFractionDigits: 1,
    }).format(value);

  return (
    <li
      className={classNames(
        "plan-vs-actual-row",
        row.over && "plan-vs-actual-row--over",
      )}
    >
      <div className="plan-vs-actual-row-head">
        <span className="plan-vs-actual-row-name">{name}</span>
        <span className="plan-vs-actual-row-value">
          {t(`${PLAN_VS_ACTUAL_KEY}.value`, {
            actual: percent(row.actualPercent),
            target: percent(row.targetPercent),
          })}
        </span>
      </div>
      <div
        className="plan-vs-actual-bar"
        role="img"
        aria-label={t(`${PLAN_VS_ACTUAL_KEY}.description`, {
          name,
          actual: percent(row.actualPercent),
          target: percent(row.targetPercent),
        })}
      >
        <div
          className="plan-vs-actual-bar-fill"
          style={{ width: `${barPercent(row.actualPercent, scale)}%` }}
        />
        <div
          className="plan-vs-actual-bar-marker"
          style={{ left: `${barPercent(row.targetPercent, scale)}%` }}
        />
      </div>
      <p className="plan-vs-actual-row-note">
        <Money amount={row.amount} currency={currency} />
        {" · "}
        {row.over
          ? t(`${PLAN_VS_ACTUAL_KEY}.over`, {
              points: percent(row.actualPercent - row.targetPercent),
            })
          : t(`${PLAN_VS_ACTUAL_KEY}.within`)}
      </p>
    </li>
  );
};
