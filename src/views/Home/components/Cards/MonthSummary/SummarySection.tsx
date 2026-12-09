import { useTranslation } from "react-i18next";

// components
import { Money } from "components";

// types
import type { MonthSummarySectionPropsType } from "./types";

import { GroupRow } from "./GroupRow";

export const SummarySection = (props: MonthSummarySectionPropsType) => {
  const { title, section, currency, showBudget = false } = props;
  const { t } = useTranslation();

  return (
    <section className="month-summary-section">
      {title !== undefined && (
        <h4 className="month-summary-section-title">
          <span>{title}</span>
          <span className="month-summary-section-total poppins">
            <Money amount={Math.abs(section.total)} currency={currency} />
          </span>
        </h4>
      )}
      {section.groups.length > 0 && (
        <ul className="month-summary-list">
          {section.groups.map((group) => (
            <GroupRow
              key={group.id ?? "uncategorized"}
              group={group}
              currency={currency}
              showBudget={showBudget}
              alwaysOpen={title === undefined && section.groups.length === 1}
            />
          ))}
        </ul>
      )}
      {title === undefined && (
        <dl className="month-summary-totals">
          <div className="month-summary-total-row">
            <dt>{t("_pages:home.dashboard.monthSummary.total")}</dt>
            <dd className="poppins">
              <Money amount={Math.abs(section.total)} currency={currency} />
            </dd>
          </div>
        </dl>
      )}
    </section>
  );
};
