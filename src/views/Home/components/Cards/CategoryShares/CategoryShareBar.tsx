import { useTranslation } from "react-i18next";

// @sito/dashboard-app
import { classNames } from "@sito/dashboard-app";

// components
import { Money } from "components";

// types
import type { CategoryShareBarPropsType } from "./types";

// constants
import { CATEGORY_SHARES_KEY } from "./constants";

// utils
import { barPercent } from "../PlanVsActual/utils";

const SUMMARY_KEY = "_pages:home.dashboard.monthSummary";

/** One category: the bar against the biggest one, then "money · %". */
export const CategoryShareBar = (props: CategoryShareBarPropsType) => {
  const { share, scale, currency } = props;
  const { t, i18n } = useTranslation();

  const name = share.isOthers
    ? t(`${CATEGORY_SHARES_KEY}.others`)
    : (share.name ?? t(`${SUMMARY_KEY}.uncategorized`));
  const percent = new Intl.NumberFormat(i18n.language, {
    maximumFractionDigits: 1,
  }).format(share.percent);

  return (
    <li
      className={classNames(
        "category-shares-row",
        share.isOthers && "category-shares-row--others",
      )}
    >
      <div className="category-shares-row-head">
        <span className="category-shares-row-name">{name}</span>
        <span className="category-shares-row-value">
          <Money amount={share.amount} currency={currency} /> · {percent} %
        </span>
      </div>
      <div className="category-shares-bar" aria-hidden="true">
        <div
          className="category-shares-bar-fill"
          style={{ width: `${barPercent(share.amount, scale)}%` }}
        />
      </div>
    </li>
  );
};
