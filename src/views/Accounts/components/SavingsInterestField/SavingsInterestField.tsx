import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useController, useFormState, useWatch } from "react-hook-form";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPencil, faPlus } from "@fortawesome/free-solid-svg-icons";

// @sito/dashboard
import { Button } from "@sito/dashboard";

// lib
import { formatDate, nowDateTimeLocal, parseNullableNumber } from "lib";

// components
import { SavingsInterestDialog } from "../SavingsInterestDialog";

// utils
import {
  getNextPeriodDate,
  getRatePeriodsError,
  getRatesOn,
} from "../InterestRatePeriodsField";

// constants
import { INTEREST_FIELD_NAMES } from "./constants";

// types
import type { SavingsInterestFieldPropsType } from "./types";

import "./styles.css";

/**
 * Interest summary inside the account form. The settings are edited in their
 * own dialog so they don't stretch the form on small screens.
 */
export function SavingsInterestField(props: SavingsInterestFieldPropsType) {
  const { control, isLoading } = props;
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);

  const [rateValue, aerValue] = useWatch({
    control,
    name: ["interestRate", "aer"],
  });
  const rate = parseNullableNumber(rateValue);
  const aer = parseNullableNumber(aerValue);
  const formatRate = (value: number) =>
    value.toLocaleString(i18n.language, { maximumFractionDigits: 4 });

  // Registered here, not in the dialog: fields of a closed dialog are unmounted
  // and skip validation on submit.
  const { field: periodsField, fieldState: periodsState } = useController({
    control,
    name: "interestRatePeriods",
    rules: {
      validate: (periods, form) => {
        const error = getRatePeriodsError(periods, form.interestRate);
        return (
          !error || t(`_entities:account.interest.periods.errors.${error}`)
        );
      },
    },
  });
  const today = nowDateTimeLocal().slice(0, 10);
  const bandRates = getRatesOn(periodsField.value, today);
  const nextChange = getNextPeriodDate(periodsField.value, today);

  const getSummary = () => {
    if (rate === null) return t("_entities:account.interest.notConfigured");
    if (bandRates.length)
      return t("_entities:account.interest.summaryRate", {
        rate: bandRates.map(formatRate).join("% / "),
      });
    return aer === null
      ? t("_entities:account.interest.summaryRate", { rate: formatRate(rate) })
      : t("_entities:account.interest.summary", {
          rate: formatRate(rate),
          aer: formatRate(aer),
        });
  };

  const { errors } = useFormState({ control, name: INTEREST_FIELD_NAMES });
  const hasError = INTEREST_FIELD_NAMES.some((name) => !!errors[name]);

  return (
    <div className="savings-interest-field">
      <div className="savings-interest-field-info">
        <span className="savings-interest-field-title">
          {t("_entities:account.interest.title")}
        </span>
        <span className="savings-interest-field-summary">{getSummary()}</span>
        {rate !== null && nextChange && (
          <span className="savings-interest-field-summary">
            {t("_entities:account.interest.periods.nextChange", {
              date: formatDate(nextChange, i18n.language),
            })}
          </span>
        )}
        {hasError && (
          <span className="savings-interest-field-error">
            {t("_entities:account.interest.invalid")}
          </span>
        )}
      </div>
      <Button
        type="button"
        variant="outlined"
        disabled={isLoading}
        onClick={() => setOpen(true)}
      >
        <FontAwesomeIcon icon={rate === null ? faPlus : faPencil} />{" "}
        {t(
          rate === null
            ? "_entities:account.interest.configure"
            : "_entities:account.interest.edit",
        )}
      </Button>
      <SavingsInterestDialog
        {...props}
        ratePeriods={{
          value: periodsField.value,
          onChange: periodsField.onChange,
          error: periodsState.error?.message,
          baseRate: rateValue,
          baseAer: aerValue,
        }}
        open={open}
        onClose={() => setOpen(false)}
      />
    </div>
  );
}
