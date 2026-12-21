import { Controller } from "react-hook-form";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

// @sito/dashboard
import type { Option } from "@sito/dashboard";
import { enumToKeyValueArray } from "@sito/dashboard-app";
import { SelectInput } from "@sito/dashboard";

// components
import { CardConfigFormDialog, CardToggleField } from "../ConfigDialog";

// lib
import { RenewalRangePreset } from "lib";

// types
import type {
  ConfigFormDialogPropsType,
  SubscriptionForecastFormType,
} from "./types";

export const ConfigFormDialog = (
  props: ConfigFormDialogPropsType<SubscriptionForecastFormType>,
) => {
  const { control, isLoading } = props;
  const { t } = useTranslation();

  const rangeOptions = useMemo(
    () =>
      enumToKeyValueArray(RenewalRangePreset)?.map((item) => ({
        id: item.value,
        value: t(`_entities:subscriptionRenewal.range.values.${item.key}`),
      })) as Option[],
    [t],
  );

  return (
    <CardConfigFormDialog
      title={t("_pages:home.dashboard.subscriptionForecast.configTitle")}
      {...props}
    >
      <Controller
        control={control}
        name="range"
        disabled={isLoading}
        render={({ field: { value, onChange, ...rest } }) => (
          <SelectInput
            required
            options={rangeOptions}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            label={t("_entities:subscriptionRenewal.range.label")}
            {...rest}
          />
        )}
      />
      <CardToggleField
        control={control}
        name="showFiltersAsBadge"
        id="subscription-forecast-show-filters-as-badge"
        label={t("_pages:home.dashboard.filterDisplay.badgeToggle")}
      />
    </CardConfigFormDialog>
  );
};
