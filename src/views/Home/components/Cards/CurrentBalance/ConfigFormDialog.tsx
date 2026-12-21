import { Controller, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

// @sito/dashboard-app
import { FormDialog } from "components/FormDialog";
// @sito/dashboard
import { AutocompleteInput, CheckInput } from "@sito/dashboard";

// hooks
import { useAccountsCommon } from "../../../../../hooks/queries/useAccountsCommon";

// lib
import { Tables } from "lib";

// types
import type {
  ConfigFormDialogPropsType,
  CurrentBalanceFormType,
} from "./types";

import "../styles.css";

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
    <FormDialog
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
            <Controller
              control={control}
              name="showDebts"
              render={({ field: { value, onChange, ...rest } }) => (
                <CheckInput
                  {...rest}
                  id="current-balance-show-debts"
                  checked={!!value}
                  label={t(
                    "_pages:home.dashboard.currentBalance.showDebtsToggle",
                  )}
                  inputClassName="dashboard-card-toggle-input"
                  containerClassName="dashboard-card-toggle"
                  onChange={(event) => onChange(event.currentTarget.checked)}
                />
              )}
            />
            <Controller
              control={control}
              name="showLastTransactions"
              render={({ field: { value, onChange, ...rest } }) => (
                <CheckInput
                  {...rest}
                  id="current-balance-show-last-transactions"
                  checked={!!value}
                  label={t(
                    "_pages:home.dashboard.currentBalance.showLastTransactionsToggle",
                  )}
                  inputClassName="dashboard-card-toggle-input"
                  containerClassName="dashboard-card-toggle"
                  onChange={(event) => onChange(event.currentTarget.checked)}
                />
              )}
            />
          </>
        )}
        <Controller
          control={control}
          name="showFiltersAsBadge"
          render={({ field: { value, onChange, ...rest } }) => (
            <CheckInput
              {...rest}
              id="current-balance-show-filters-as-badge"
              checked={!!value}
              label={t("_pages:home.dashboard.filterDisplay.badgeToggle")}
              inputClassName="dashboard-card-toggle-input"
              containerClassName="dashboard-card-toggle"
              onChange={(event) => onChange(event.currentTarget.checked)}
            />
          )}
        />
      </div>
    </FormDialog>
  );
};
