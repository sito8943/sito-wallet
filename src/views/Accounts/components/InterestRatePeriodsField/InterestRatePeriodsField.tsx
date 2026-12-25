import { useState } from "react";
import type { FocusEvent } from "react";
import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus, faWarning } from "@fortawesome/free-solid-svg-icons";

// @sito/dashboard
import { Button } from "@sito/dashboard";

// lib
import { nowDateTimeLocal } from "lib";

// components
import { InfoTooltip } from "../../../../components/InfoTooltip";
import { InterestRatePeriod } from "./InterestRatePeriod";

// types
import type { InterestRatePeriodsFieldPropsType } from "./types";

// constants
import { MAX_PERIODS } from "./constants";

// utils
import { createRatePeriod, getRatePeriodsError } from "./utils";

import "./styles.css";

/** Rates that depend on the balance and change on given dates. */
export function InterestRatePeriodsField(
  props: InterestRatePeriodsFieldPropsType,
) {
  const { value, onChange, error, baseRate, baseAer, isLoading } = props;
  const { t } = useTranslation();
  const periods = value ?? [];

  // Half-typed rows are not errors yet: wait until the focus leaves the section.
  const [visited, setVisited] = useState(false);
  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setVisited(true);
  };
  const currentError = getRatePeriodsError(periods, baseRate);
  const showError = !!currentError && (visited || !!error);

  const addPeriod = () => {
    setVisited(false);
    onChange([
      ...periods,
      createRatePeriod(
        periods,
        baseRate,
        baseAer,
        nowDateTimeLocal().slice(0, 10),
      ),
    ]);
  };

  return (
    <section
      className="interest-rate-periods"
      aria-labelledby="interest-rate-periods-title"
      onBlur={handleBlur}
    >
      <h4
        id="interest-rate-periods-title"
        className="interest-rate-periods-title"
      >
        {t("_entities:account.interest.periods.title")}
        <InfoTooltip text={t("_entities:account.interest.periods.info")} />
      </h4>
      {periods.length > 0 && (
        <ul className="interest-rate-periods-list">
          {periods.map((period, index) => (
            <InterestRatePeriod
              key={index}
              index={index}
              period={period}
              isLoading={isLoading}
              onChange={(next) =>
                onChange(periods.map((item, i) => (i === index ? next : item)))
              }
              onRemove={() => onChange(periods.filter((_, i) => i !== index))}
            />
          ))}
        </ul>
      )}
      {showError && (
        <p className="interest-rate-periods-error" role="alert">
          <FontAwesomeIcon icon={faWarning} />
          {t(`_entities:account.interest.periods.errors.${currentError}`)}
        </p>
      )}
      {periods.length < MAX_PERIODS && (
        <Button
          type="button"
          variant="outlined"
          className="interest-rate-periods-add"
          disabled={isLoading}
          onClick={addPeriod}
        >
          <FontAwesomeIcon icon={faPlus} />
          {t(
            periods.length
              ? "_entities:account.interest.periods.addDate"
              : "_entities:account.interest.periods.add",
          )}
        </Button>
      )}
    </section>
  );
}
