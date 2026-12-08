import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

// @sito/dashboard-app
import { CheckInput, FormDialog } from "@sito/dashboard-app";

// types
import type { ConfigFormDialogPropsType, MonthSummaryFormType } from "./types";

import "../styles.css";

export const ConfigFormDialog = (
  props: ConfigFormDialogPropsType<MonthSummaryFormType>,
) => {
  const { control } = props;
  const { t } = useTranslation();

  return (
    <FormDialog
      title={t("_pages:home.dashboard.monthSummary.configTitle")}
      {...props}
    >
      <Controller
        control={control}
        name="accountsInOwnCurrency"
        render={({ field: { value, onChange, ...rest } }) => (
          <CheckInput
            {...rest}
            id="month-summary-accounts-own-currency"
            checked={!!value}
            label={t("_pages:home.dashboard.monthSummary.ownCurrencyLabel")}
            helperText={t(
              "_pages:home.dashboard.monthSummary.ownCurrencyHelper",
            )}
            inputClassName="dashboard-card-toggle-input"
            containerClassName="dashboard-card-toggle"
            onChange={(event) => onChange(event.currentTarget.checked)}
          />
        )}
      />
      <Controller
        control={control}
        name="showFiltersAsBadge"
        render={({ field: { value, onChange, ...rest } }) => (
          <CheckInput
            {...rest}
            id="month-summary-show-filters-as-badge"
            checked={!!value}
            label={t("_pages:home.dashboard.filterDisplay.badgeToggle")}
            inputClassName="dashboard-card-toggle-input"
            containerClassName="dashboard-card-toggle"
            onChange={(event) => onChange(event.currentTarget.checked)}
          />
        )}
      />
    </FormDialog>
  );
};
