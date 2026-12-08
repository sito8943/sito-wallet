// components
import { Money } from "components";

// types
import type { MonthSummarySectionPropsType } from "./types";

import { GroupRow } from "./GroupRow";

export const SummarySection = (props: MonthSummarySectionPropsType) => {
  const { title, section, currency, showBudget = false } = props;

  return (
    <section className="month-summary-section">
      <h4 className="month-summary-section-title">
        <span>{title}</span>
        <span className="month-summary-section-total poppins">
          <Money amount={Math.abs(section.total)} currency={currency} />
        </span>
      </h4>
      {section.groups.length > 0 && (
        <ul className="month-summary-list">
          {section.groups.map((group) => (
            <GroupRow
              key={group.id ?? "uncategorized"}
              group={group}
              currency={currency}
              showBudget={showBudget}
            />
          ))}
        </ul>
      )}
    </section>
  );
};
