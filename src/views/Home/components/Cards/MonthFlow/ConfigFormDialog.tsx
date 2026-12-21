import { useMemo } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

// @sito/dashboard
import type { Option } from "@sito/dashboard";
import { FormDialog } from "components/FormDialog";
import { CheckInput, SelectInput } from "@sito/dashboard";

// constants
import { MONTH_SUMMARY_MONTH_CHOICES } from "../MonthSummary/constants";
import { MONTH_FLOW_KEY, MONTH_FLOW_WINDOWS } from "./constants";

// types
import type { ConfigFormDialogPropsType, MonthFlowFormType } from "./types";

import "../styles.css";

const SUMMARY_KEY = "_pages:home.dashboard.monthSummary";

export const ConfigFormDialog = (
  props: ConfigFormDialogPropsType<MonthFlowFormType>,
) => {
  const { control } = props;
  const { t } = useTranslation();

  const monthOptions = useMemo<Option[]>(
    () =>
      MONTH_SUMMARY_MONTH_CHOICES.map((value) => ({
        id: value,
        value: t(`${SUMMARY_KEY}.monthOptions.${value}`),
      })),
    [t],
  );
  const windowOptions = useMemo<Option[]>(
    () =>
      MONTH_FLOW_WINDOWS.map((count) => ({
        id: count,
        value: t(`${MONTH_FLOW_KEY}.monthsOption`, { count }),
      })),
    [t],
  );

  return (
    <FormDialog title={t(`${MONTH_FLOW_KEY}.configTitle`)} {...props}>
      <Controller
        control={control}
        name="month"
        render={({ field: { value, onChange, ...rest } }) => (
          <SelectInput
            options={monthOptions}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            label={t(`${MONTH_FLOW_KEY}.lastMonthLabel`)}
            inputClassName="dashboard-card-select-input"
            {...rest}
          />
        )}
      />
      <Controller
        control={control}
        name="months"
        render={({ field: { value, onChange, ...rest } }) => (
          <SelectInput
            options={windowOptions}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            label={t(`${MONTH_FLOW_KEY}.monthsLabel`)}
            inputClassName="dashboard-card-select-input"
            {...rest}
          />
        )}
      />
      <Controller
        control={control}
        name="showMonthPicker"
        render={({ field: { value, onChange, ...rest } }) => (
          <CheckInput
            {...rest}
            id="month-flow-show-month-picker"
            checked={!!value}
            label={t(`${MONTH_FLOW_KEY}.showMonthPicker`)}
            inputClassName="dashboard-card-toggle-input"
            containerClassName="dashboard-card-toggle"
            onChange={(event) => onChange(event.currentTarget.checked)}
          />
        )}
      />
    </FormDialog>
  );
};
