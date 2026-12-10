import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleInfo, faPlus } from "@fortawesome/free-solid-svg-icons";

// @sito/dashboard-app
import { Button } from "@sito/dashboard-app";

import { MonthNavigator } from "../../MonthSummary/MonthNavigator";
import { CalculatorLineRow } from "./CalculatorLineRow";

// types
import type { CalculatorLinesSectionPropsType } from "./types";

import "../../MonthSummary/styles.css";

export const CalculatorLinesSection = (
  props: CalculatorLinesSectionPropsType,
) => {
  const { kind, lines, monthOptions, onAdd, onChange, onRemove } = props;
  const { t, i18n } = useTranslation();
  const fromMonthHint = t(
    "_pages:home.dashboard.transactionTypeResume.calculator.monthly.fromMonthHint",
  );
  // Monthly lines only: the projected month whose amounts are shown (1..N)
  const [picked, setPicked] = useState(1);
  const lastMonth = Math.max(1, monthOptions.length - 1);
  const month = Math.min(picked, lastMonth);
  const now = new Date();
  const pickedDate = new Date(now.getFullYear(), now.getMonth() + month, 1);

  return (
    <section className="type-resume-calculator-section">
      <h3 className="type-resume-calculator-section-title">
        {t(
          `_pages:home.dashboard.transactionTypeResume.calculator.${kind}.title`,
        )}
      </h3>
      {kind === "monthly" && lines.length > 0 && (
        <div className="type-resume-calculator-month-picker">
          <MonthNavigator
            value={{
              year: pickedDate.getFullYear(),
              month: pickedDate.getMonth() + 1,
            }}
            locale={i18n.language}
            canGoPrevious={month > 1}
            canGoNext={month < lastMonth}
            onPrevious={() => setPicked(month - 1)}
            onNext={() => setPicked(month + 1)}
          />
          <FontAwesomeIcon
            icon={faCircleInfo}
            tabIndex={0}
            aria-label={fromMonthHint}
            data-tooltip-id="tooltip"
            data-tooltip-content={fromMonthHint}
            className="type-resume-calculator-month-info"
          />
        </div>
      )}
      {lines.map((line) => (
        <CalculatorLineRow
          key={line.id}
          kind={kind}
          line={line}
          month={month}
          monthOptions={monthOptions}
          onChange={(patch) => onChange(line.id, patch)}
          onRemove={() => onRemove(line.id)}
        />
      ))}
      <Button
        type="button"
        variant="outlined"
        className="type-resume-calculator-add"
        onClick={onAdd}
      >
        <FontAwesomeIcon icon={faPlus} />
        {t(
          `_pages:home.dashboard.transactionTypeResume.calculator.${kind}.add`,
        )}
      </Button>
    </section>
  );
};
