import { useMemo } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

// @sito/dashboard
import type { Option } from "@sito/dashboard";
import { FormDialog } from "components/FormDialog";
import { CheckInput, SelectInput } from "@sito/dashboard";

// constants
import { MONTH_SUMMARY_MONTH_CHOICES } from "../MonthSummary/constants";
import { CATEGORY_SHARES_KEY } from "./constants";

// types
import type {
  CategorySharesFormType,
  ConfigFormDialogPropsType,
} from "./types";

import "../styles.css";

const SUMMARY_KEY = "_pages:home.dashboard.monthSummary";

export const ConfigFormDialog = (
  props: ConfigFormDialogPropsType<CategorySharesFormType>,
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

  return (
    <FormDialog title={t(`${CATEGORY_SHARES_KEY}.configTitle`)} {...props}>
      <Controller
        control={control}
        name="month"
        render={({ field: { value, onChange, ...rest } }) => (
          <SelectInput
            options={monthOptions}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            label={t(`${SUMMARY_KEY}.monthLabel`)}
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
            id="category-shares-show-month-picker"
            checked={!!value}
            label={t(`${CATEGORY_SHARES_KEY}.showMonthPicker`)}
            inputClassName="dashboard-card-toggle-input"
            containerClassName="dashboard-card-toggle"
            onChange={(event) => onChange(event.currentTarget.checked)}
          />
        )}
      />
      <Controller
        control={control}
        name="byGroup"
        render={({ field: { value, onChange, ...rest } }) => (
          <CheckInput
            {...rest}
            id="category-shares-by-group"
            checked={!!value}
            label={t(`${CATEGORY_SHARES_KEY}.byGroupDefault`)}
            inputClassName="dashboard-card-toggle-input"
            containerClassName="dashboard-card-toggle"
            onChange={(event) => onChange(event.currentTarget.checked)}
          />
        )}
      />
    </FormDialog>
  );
};
