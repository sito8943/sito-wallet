import { classNames } from "@sito/dashboard";
import { useTranslation } from "react-i18next";

// components
import { Money } from "components";

// types
import { PlanTargetKind, PlanTargetStatus } from "./types";
import type { PlanTargetRowPropsType } from "./types";

// constants
import { PLAN_TARGETS_KEY } from "./constants";

const SUMMARY_KEY = "_pages:home.dashboard.monthSummary";

/** A plan row: name and status, a bar up to 100 %, then "real of target · %". */
export const PlanTargetRow = (props: PlanTargetRowPropsType) => {
  const { row, currency } = props;
  const { t } = useTranslation();

  const name =
    row.kind === PlanTargetKind.Income
      ? t(`${SUMMARY_KEY}.sections.income`)
      : row.kind === PlanTargetKind.Expenses
        ? t(`${SUMMARY_KEY}.sections.expenses`)
        : (row.name ?? t(`${SUMMARY_KEY}.uncategorized`));
  const hasTarget = row.status !== PlanTargetStatus.NoTarget;
  // Fills up to 100 %; going over shows in the colour, not the length
  const fill = Math.min(Math.max(row.percentOfTarget ?? 0, 0), 100);

  return (
    <li
      className={classNames(
        "plan-targets-row",
        `plan-targets-row--${row.status}`,
      )}
    >
      <div className="plan-targets-row-head">
        <span className="plan-targets-row-name">{name}</span>
        {hasTarget && (
          <span className="plan-targets-row-status">
            {t(`${PLAN_TARGETS_KEY}.status.${row.status}`)}
          </span>
        )}
      </div>
      {row.target != null && (
        <div
          className="plan-targets-bar"
          role="progressbar"
          aria-label={name}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(fill)}
        >
          <div
            className="plan-targets-bar-fill"
            style={{ width: `${fill}%` }}
          />
        </div>
      )}
      <p className="plan-targets-row-values">
        <Money amount={row.real} currency={currency} />
        {row.target != null && (
          <>
            {` ${t(`${PLAN_TARGETS_KEY}.of`)} `}
            <Money amount={row.target} currency={currency} />
            {row.percentOfTarget != null &&
              ` · ${Math.round(row.percentOfTarget)} %`}
          </>
        )}
      </p>
    </li>
  );
};
