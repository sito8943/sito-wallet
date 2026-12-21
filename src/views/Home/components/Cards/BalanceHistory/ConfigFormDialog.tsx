import { useEffect, useMemo } from "react";
import { Controller, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

// @sito/dashboard
import type { Option } from "@sito/dashboard";
import { AutocompleteInput } from "@sito/dashboard";

// components
import {
  CardConfigFormDialog,
  CardSelectField,
  CardToggleField,
} from "../ConfigDialog";

// hooks
import { useAccountsCommon } from "../../../../../hooks/queries/useAccountsCommon";

// lib
import { Tables } from "lib";

// types
import {
  type ConfigFormDialogPropsType,
  type BalanceHistoryFormType,
  BalanceHistoryPreset,
} from "./types";

// constants
import { DEFAULT_BALANCE_HISTORY_PRESET } from "./constants";

// utils
import { filterAccountsByCurrency } from "./utils";

export const ConfigFormDialog = (
  props: ConfigFormDialogPropsType<BalanceHistoryFormType>,
) => {
  const { control, setValue } = props;
  const { t } = useTranslation();

  const { data: accounts } = useAccountsCommon();

  const presetOptions = useMemo<Option[]>(
    () =>
      Object.values(BalanceHistoryPreset).map((value) => ({
        id: value,
        value: t(`_pages:home.dashboard.balanceHistory.presets.${value}`),
      })),
    [t],
  );

  const preset = useWatch({ control, name: "preset" });
  const selectedAccounts = useWatch({ control, name: "accounts" });

  const accountOptions = useMemo(
    () => filterAccountsByCurrency(accounts ?? [], selectedAccounts),
    [accounts, selectedAccounts],
  );

  useEffect(() => {
    if (setValue && preset === undefined) {
      setValue("preset", DEFAULT_BALANCE_HISTORY_PRESET);
    }
  }, [setValue, preset]);

  return (
    <CardConfigFormDialog
      title={t("_pages:home.dashboard.balanceHistory.configTitle")}
      {...props}
    >
      <Controller
        control={control}
        name="accounts"
        render={({ field: { value, onChange, ...rest } }) => (
          <AutocompleteInput
            value={value}
            multiple
            label={t("_entities:transaction.account.label")}
            autoComplete={`${Tables.Accounts}-${t(
              "_entities:transaction.account.label",
            )}`}
            onChange={(v) => onChange(v)}
            options={accountOptions}
            containerClassName="dashboard-card-autocomplete-full"
            {...rest}
          />
        )}
      />
      <CardSelectField
        control={control}
        name="preset"
        required
        options={presetOptions}
        label={t("_pages:home.dashboard.balanceHistory.presetLabel")}
      />
      <CardToggleField
        control={control}
        name="showFiltersAsBadge"
        id="balance-history-show-filters-as-badge"
        label={t("_pages:home.dashboard.filterDisplay.badgeToggle")}
      />
    </CardConfigFormDialog>
  );
};
