import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

// icons
import {
  faPlus,
  faListUl,
  faMoneyBillTransfer,
  faScaleBalanced,
} from "@fortawesome/free-solid-svg-icons";

// @sito/dashboard-app
import { IconButton, useDialog } from "@sito/dashboard-app";

// hooks
import { useAccountById, useAccountsList } from "hooks";
import {
  useAdjustBalanceMutation,
  useTransferDialog,
} from "../../../../Accounts/hooks";
import { useAddTransaction } from "../../../../Transactions/hooks";

// components
import { Money, QueryError } from "components";
import { AdjustBalanceDialog } from "../../../../Accounts/components/AdjustBalanceDialog";
import { TransferDialog } from "../../../../Accounts/components/TransferDialog";
import { AddTransactionDialog } from "../../../../Transactions/components";
import { ConfigFormDialog } from "./ConfigFormDialog";
import { AccountsBalanceList } from "./AccountsBalanceList";
import { ActiveFilters } from "./ActiveFilters";
import { DashboardCard } from "../DashboardCard";
import { RecentTransactionsDialog } from "views/Transactions";
import { LastTransactionsList } from "../LastTransactions";
import { resolveCardConfig } from "../utils";

// styles
import "../styles.css";

// types
import type { CurrentBalancePropsType } from "./types";
import type { CardConfigOverrideType } from "../types";
import type { FilterTransactionDto } from "lib";

// utils
import {
  formToDto,
  CONFIG_KEYS,
  getActiveFiltersCount,
  parseFormConfig,
  roundCurrency,
  selectBalanceAccounts,
} from "./utils";

// constants
import { ACCOUNTS_LIST_QUERY } from "./constants";

export const CurrentBalanceCard = (props: CurrentBalancePropsType) => {
  const { title, config, id, user, onDelete, dragHandleProps } = props;
  const { t } = useTranslation();
  const [configOverride, setConfigOverride] =
    useState<CardConfigOverrideType | null>(null);
  const effectiveConfig = resolveCardConfig(config, configOverride);

  const { pickedAccounts, showDebts, showLastTransactions } = useMemo(() => {
    const parsed = parseFormConfig(effectiveConfig);
    const isSingle = parsed.accounts.length === 1;
    return {
      pickedAccounts: parsed.accounts,
      // Only meaningful with exactly one account.
      showDebts: isSingle && !!parsed.showDebts,
      showLastTransactions: isSingle && !!parsed.showLastTransactions,
    };
  }, [effectiveConfig]);

  // One account: its own detail (debts, last transactions). Otherwise a list
  // of balances taken from the accounts list, in a single request.
  const isSingle = pickedAccounts.length === 1;
  const accountId = isSingle ? pickedAccounts[0].id : undefined;

  const {
    data: accountData,
    isLoading: isLoadingAccount,
    error: accountError,
    refetch: refetchAccount,
  } = useAccountById({
    id: accountId,
    includePendingDebts: showDebts,
    includeLastTransactions: showLastTransactions,
  });
  const {
    data: accountsData,
    isLoading: isLoadingList,
    error: listError,
    refetch: refetchList,
  } = useAccountsList({
    query: ACCOUNTS_LIST_QUERY,
    enabled: !isSingle,
  });
  const isLoading = isSingle ? isLoadingAccount : isLoadingList;
  // A failed load is not an empty account: only a missing answer is an error.
  const loadError = isSingle
    ? !accountData
      ? accountError
      : null
    : !accountsData
      ? listError
      : null;
  const retryLoad = () => void (isSingle ? refetchAccount() : refetchList());
  const account = isSingle ? (accountData ?? null) : null;
  const listAccounts = useMemo(
    () =>
      isSingle
        ? []
        : selectBalanceAccounts(accountsData?.items ?? [], pickedAccounts),
    [accountsData?.items, isSingle, pickedAccounts],
  );

  const balance = account?.balance ?? 0;
  const symbol = account?.currency?.symbol ?? "";
  const currencyName = account?.currency?.name ?? "";

  const pendingDebt = roundCurrency(account?.pendingDebts ?? 0);
  const realBalance = roundCurrency(balance - pendingDebt);

  const recentTransactionsDialog = useDialog();

  const adjustBalance = useAdjustBalanceMutation();
  const addTransaction = useAddTransaction({
    account,
  });
  const transfer = useTransferDialog();
  const canTransfer = account ? transfer.canTransfer(account) : false;

  const recentTransactionsFilters = useMemo<FilterTransactionDto>(
    () => ({
      ...(accountId ? { accountId } : {}),
      softDeleteScope: "ACTIVE",
    }),
    [accountId],
  );

  const lastTransactions = account?.lastTransactions ?? [];

  return (
    <>
      <DashboardCard
        id={id}
        userId={user?.id ?? 0}
        title={title}
        defaultTitle={t("_pages:home.dashboard.currentBalance.defaultTitle")}
        config={effectiveConfig}
        onDelete={onDelete}
        dragHandleProps={dragHandleProps}
        isBusy={isLoading}
        loadingOverlay={isLoading}
        parseFormConfig={parseFormConfig}
        formToDto={formToDto}
        configKeys={CONFIG_KEYS}
        onConfigSaved={(savedConfig) =>
          setConfigOverride({ baseConfig: config, savedConfig })
        }
        ConfigFormDialog={ConfigFormDialog}
        shouldShowActiveFiltersBadge={(formConfig) =>
          !!formConfig.showFiltersAsBadge
        }
        getActiveFiltersCount={getActiveFiltersCount}
        renderActiveFilters={({ formConfig }) => (
          <ActiveFilters accounts={formConfig.accounts} />
        )}
      >
        {() => (
          <div className="current-balance-content">
            {loadError ? (
              <QueryError error={loadError} compact onRetry={retryLoad} />
            ) : !isSingle ? (
              <AccountsBalanceList
                accounts={listAccounts}
                isLoading={isLoading}
              />
            ) : (
              <div className="current-balance-summary">
                <div className="current-balance-amounts">
                  <p className="current-balance-amount poppins">
                    <Money
                      amount={balance}
                      currency={{ name: currencyName, symbol }}
                      loading={isLoading}
                    />
                  </p>
                  {account && showDebts && pendingDebt > 0 && (
                    <p className="current-balance-real">
                      {t("_pages:home.dashboard.currentBalance.realBalance")}:{" "}
                      <Money
                        amount={realBalance}
                        currency={{ name: currencyName, symbol }}
                      />{" "}
                      <span className="current-balance-debt">
                        ·{" "}
                        {t("_pages:home.dashboard.currentBalance.pendingDebts")}{" "}
                        −
                        <Money
                          amount={pendingDebt}
                          currency={{ name: currencyName, symbol }}
                        />
                      </span>
                    </p>
                  )}
                </div>
                {account && (
                  <div className="current-balance-actions">
                    <IconButton
                      onClick={() => addTransaction.openDialog()}
                      icon={faPlus}
                      data-tooltip-id="tooltip"
                      data-tooltip-content={t("_pages:transactions.add")}
                      aria-label={t("_pages:transactions.add")}
                    />
                    <IconButton
                      disabled={!canTransfer}
                      onClick={() => transfer.openTransferDialog(account)}
                      icon={faMoneyBillTransfer}
                      data-tooltip-id="tooltip"
                      data-tooltip-content={t(
                        canTransfer
                          ? "_pages:accounts.actions.transfer.text"
                          : "_pages:accounts.actions.transfer.unavailable",
                      )}
                      aria-label={t("_pages:accounts.actions.transfer.text")}
                    />
                    <IconButton
                      onClick={recentTransactionsDialog.handleOpen}
                      icon={faListUl}
                      data-tooltip-id="tooltip"
                      data-tooltip-content={t(
                        "_pages:home.dashboard.recentTransactions.action",
                      )}
                      aria-label={t(
                        "_pages:home.dashboard.recentTransactions.action",
                      )}
                    />
                    <IconButton
                      disabled={adjustBalance.isLoading}
                      onClick={() => {
                        adjustBalance.action(account).onClick?.();
                      }}
                      icon={faScaleBalanced}
                      data-tooltip-id="tooltip"
                      data-tooltip-content={t(
                        "_pages:accounts.actions.adjustBalance.text",
                      )}
                      aria-label={t(
                        "_pages:accounts.actions.adjustBalance.text",
                      )}
                    />
                  </div>
                )}
              </div>
            )}
            {account && showLastTransactions ? (
              <LastTransactionsList
                transactions={lastTransactions}
                isLoading={isLoading}
                onClick={recentTransactionsDialog.handleOpen}
              />
            ) : null}
          </div>
        )}
      </DashboardCard>
      <AdjustBalanceDialog {...adjustBalance} />
      <AddTransactionDialog {...addTransaction} />
      <TransferDialog {...transfer} />
      <RecentTransactionsDialog
        open={recentTransactionsDialog.open}
        onClose={recentTransactionsDialog.handleClose}
        title={t("_pages:home.dashboard.recentTransactions.title")}
        filters={recentTransactionsFilters}
        enabled={!!account?.id}
      />
    </>
  );
};
