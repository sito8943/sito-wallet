import { useState } from "react";
import { useTranslation } from "react-i18next";

// icons
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";

// @sito/dashboard-app
import { classNames } from "@sito/dashboard-app";

// components
import { Money } from "components";

// types
import type { MonthSummaryGroupRowPropsType } from "./types";

// utils
import { formatPercent, isOverBudget } from "./utils";

export const GroupRow = (props: MonthSummaryGroupRowPropsType) => {
  const { group, currency, showBudget, alwaysOpen = false } = props;
  const { t, i18n } = useTranslation();
  const [toggled, setToggled] = useState(false);
  const open = alwaysOpen || toggled;

  const name =
    group.name ?? t("_pages:home.dashboard.monthSummary.uncategorized");
  const hasCategories = group.categories.length > 0;
  const hasBudget = showBudget && group.budgetPercent !== null;
  const over =
    hasBudget && isOverBudget(group.actualPercent, group.budgetPercent);

  const header = (
    <>
      <span
        className="month-summary-dot"
        style={group.color ? { backgroundColor: group.color } : undefined}
      />
      <span className="month-summary-row-name">{name}</span>
      {hasBudget && group.actualPercent !== null && (
        <span
          className={classNames(
            "month-summary-budget",
            over && "month-summary-budget--over",
          )}
          title={t("_pages:home.dashboard.monthSummary.budgetHint", {
            percent: formatPercent(group.budgetPercent ?? 0, i18n.language),
          })}
        >
          {formatPercent(group.actualPercent, i18n.language)} /{" "}
          {formatPercent(group.budgetPercent ?? 0, i18n.language)}
        </span>
      )}
      <span
        className={classNames(
          "month-summary-row-total",
          over && "month-summary-row-total--over",
        )}
      >
        <Money amount={Math.abs(group.total)} currency={currency} />
      </span>
    </>
  );

  return (
    <li className="month-summary-group">
      {hasCategories && !alwaysOpen ? (
        <button
          type="button"
          className="month-summary-row month-summary-row--toggle"
          aria-expanded={open}
          onClick={() => setToggled((value) => !value)}
        >
          <FontAwesomeIcon
            icon={faChevronDown}
            className={classNames(
              "month-summary-caret",
              open && "month-summary-caret--open",
            )}
          />
          {header}
        </button>
      ) : (
        <div className="month-summary-row">{header}</div>
      )}
      {open && hasCategories && (
        <ul className="month-summary-categories">
          {group.categories.map((category) => (
            <li key={category.id} className="month-summary-category">
              <span
                className="month-summary-dot"
                style={
                  category.color
                    ? { backgroundColor: category.color }
                    : undefined
                }
              />
              <span className="month-summary-row-name">{category.name}</span>
              {category.actualPercent !== null && (
                <span className="month-summary-percent">
                  {formatPercent(category.actualPercent, i18n.language)}
                </span>
              )}
              <span className="month-summary-row-total">
                <Money amount={Math.abs(category.total)} currency={currency} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
};
