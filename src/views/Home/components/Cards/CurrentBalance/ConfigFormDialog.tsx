import { Controller, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

// @sito/dashboard-app
// @sito/dashboard
import { AutocompleteInput } from "@sito/dashboard";

// components
import { CardConfigFormDialog, CardToggleField } from "../ConfigDialog";

// hooks
import { useAccountsCommon } from "../../../../../hooks/queries/useAccountsCommon";

// lib
import { Tables } from "lib";

// types
import type {
  ConfigFormDialogPropsType,
  CurrentBalanceFormType,
} from "./types";

export const ConfigFormDialog = (
  props: ConfigFormDialogPropsType<CurrentBalanceFormType>,
) => {
  const { control } = props;
  const { t } = useTranslation();

  const { data: accounts } = useAccountsCommon({ enabled: props.open });
  // Debts and last transactions only exist for a single account.
  const selectedAccounts = useWatch({ control, name: "accounts" });
  const isSingle = (selectedAccounts?.length ?? 0) === 1;

  return (
    <CardConfigFormDialog
      title={t("_pages:home.dashboard.currentBalance.configTitle")}
      {...props}
    >
      <Controller
        control={control}
        name="accounts"
        render={({ field: { value, onChange, ...rest } }) => (
          <AutocompleteInput
            value={value ?? []}
            multiple
            helperText={t(
              "_pages:home.dashboard.currentBalance.accountsHelper",
            )}
            label={t("_entities:transaction.account.label")}
            autoComplete={`${Tables.Accounts}-${t(
              "_entities:transaction.account.label",
            )}`}
            onChange={(v) => onChange(v)}
            options={accounts ?? []}
            containerClassName="dashboard-card-autocomplete-full"
            {...rest}
          />
        )}
      />
      <div>
        {isSingle && (
          <>
            <CardToggleField
              control={control}
              name="showDebts"
              id="current-balance-show-debts"
              label={t("_pages:home.dashboard.currentBalance.showDebtsToggle")}
            />
            <CardToggleField
              control={control}
              name="showLastTransactions"
              id="current-balance-show-last-transactions"
              label={t(
                "_pages:home.dashboard.currentBalance.showLastTransactionsToggle",
              )}
            />
          </>
        )}
        <CardToggleField
          control={control}
          name="showFiltersAsBadge"
          id="current-balance-show-filters-as-badge"
          label={t("_pages:home.dashboard.filterDisplay.badgeToggle")}
        />
      </div>
    </CardConfigFormDialog>
  );
};
