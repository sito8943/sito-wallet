import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus } from "@fortawesome/free-solid-svg-icons";

// @sito/dashboard-app
import {
  useDeleteDialog,
  useRestoreDialog,
  useExportActionMutate,
  Page,
  ConfirmationDialog,
  useImportDialog,
  ImportDialog,
  useNotification,
  PrettyGrid,
} from "@sito/dashboard-app";

// providers
import {
  useFeatureFlags,
  useManager,
  useRegisterBottomNavAction,
} from "providers";

// components
import {
  AddAccountDialog,
  AccountCard,
  EditAccountDialog,
  AdjustBalanceDialog,
  AdjustRewardsDialog,
  TransferDialog,
} from "./components";
import { AddTransactionDialog } from "../Transactions/components/AddTransactionDialog";
import {
  EmptyList,
  LocalSearchInput,
  LocalSearchNoResults,
  MobileSelectionBar,
  QueryError,
} from "components";

// hooks
import {
  useInfiniteAccountsList,
  useListSearch,
  AccountsQueryKeys,
  useMobileNavbar,
  useMobileMultiSelection,
  useSwipeDeleteState,
  RESTORE_NAME_IN_USE_KEY,
  useMutationErrorHandler,
} from "hooks";
import {
  useAddAccountDialog,
  useEditAccountDialog,
  useViewTransactionsAction,
  useAdjustBalanceMutation,
  useAdjustRewardsMutation,
  useTransferDialog,
} from "./hooks";
import { useAddTransaction } from "../Transactions/hooks/useAddTransaction";

// types
import type {
  AccountDto,
  FilterAccountDto,
  ImportPreviewAccountDto,
} from "lib";
import { AccountActions } from "./types";
import { getDeleteAction } from "../../components/Card/utils";
import {
  Tables,
  isFeatureDisabledBusinessError,
  defaultAccountsListFilters,
  normalizeListFilters,
} from "lib";

// styles
import "./styles.css";

export function Accounts() {
  const { t } = useTranslation();
  const { showErrorNotification } = useNotification();

  const manager = useManager();
  const { isFeatureEnabled } = useFeatureFlags();
  const transactionsEnabled = isFeatureEnabled("transactionsEnabled");

  const [selectedTransactionAccount, setSelectedTransactionAccount] =
    useState<AccountDto | null>(null);

  const search = useListSearch();
  const searchFilters = useMemo(
    () =>
      search.query
        ? { ...defaultAccountsListFilters, name: search.query }
        : defaultAccountsListFilters,
    [search.query],
  );

  const {
    data,
    isLoading,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteAccountsList({ filters: searchFilters });

  const items = useMemo(
    () => data?.pages?.flatMap((page) => page.items) ?? [],
    [data?.pages],
  );

  useEffect(() => {
    if (!isFeatureDisabledBusinessError(error)) return;

    showErrorNotification({
      message: t("_pages:featureFlags.moduleUnavailable"),
    });
  }, [error, showErrorNotification, t]);

  // #region actions

  const viewTransactions = useViewTransactionsAction({});

  const addTransaction = useAddTransaction({
    account: selectedTransactionAccount,
  });

  const transfer = useTransferDialog();

  const deleteAccount = useDeleteDialog({
    mutationFn: (dto) => manager.Accounts.softDelete(dto),
    ...AccountsQueryKeys.all(),
  });
  const accountSwipeDelete = useSwipeDeleteState(deleteAccount.handleClose);

  const handleMutationError = useMutationErrorHandler();
  const restoreAccount = useRestoreDialog({
    mutationFn: (dto) => manager.Accounts.restore(dto),
    onError: (restoreError) =>
      handleMutationError(restoreError, { uniqueKey: RESTORE_NAME_IN_USE_KEY }),
    ...AccountsQueryKeys.all(),
  });

  const addAccount = useAddAccountDialog();

  const editAccount = useEditAccountDialog();

  const exportAccounts = useExportActionMutate({
    entity: Tables.Accounts,
    mutationFn: () =>
      manager.Accounts.export(
        normalizeListFilters(defaultAccountsListFilters) as FilterAccountDto,
      ),
  });

  const importAccounts = useImportDialog<AccountDto, ImportPreviewAccountDto>({
    entity: Tables.Accounts,
    fileProcessor: (file, options) =>
      manager.Accounts.processImport(file, options?.override),
    mutationFn: (dto) => manager.Accounts.import(dto),
    ...AccountsQueryKeys.all(),
  });

  const adjustBalance = useAdjustBalanceMutation();

  const adjustRewards = useAdjustRewardsMutation();

  // #endregion

  const getActions = useCallback(
    (record: AccountDto) => [
      {
        id: AccountActions.AddTransaction,
        hidden: !!record.deletedAt || !transactionsEnabled,
        disabled: !!record.deletedAt || !transactionsEnabled,
        icon: <FontAwesomeIcon className="account-action-icon" icon={faPlus} />,
        tooltip: t("_pages:accounts.actions.addTransaction.text"),
        onClick: () => {
          setSelectedTransactionAccount(record);
          addTransaction.openDialog();
        },
      },
      transfer.action(record),
      viewTransactions.action(record),
      adjustBalance.action(record),
      adjustRewards.action(record),
      deleteAccount.action(record),
      // restore defaults to multiple:false in the lib; enable batch restore
      { ...restoreAccount.action(record), multiple: true },
    ],
    [
      addTransaction,
      adjustBalance,
      adjustRewards,
      deleteAccount,
      restoreAccount,
      t,
      transfer,
      transactionsEnabled,
      viewTransactions,
    ],
  );

  const mobileSelection = useMobileMultiSelection<AccountDto>({
    items,
    getActions,
    onInteraction: accountSwipeDelete.resetSwipe,
  });

  const pageToolbar = useMemo(() => {
    return [exportAccounts.action(), importAccounts.action()];
  }, [exportAccounts, importAccounts]);

  useMobileNavbar(t("_pages:accounts.title"), pageToolbar);

  const openAddAccountRef = useRef(addAccount.openDialog);
  useEffect(() => {
    openAddAccountRef.current = addAccount.openDialog;
  }, [addAccount.openDialog]);
  useRegisterBottomNavAction(
    useCallback(() => openAddAccountRef.current(), []),
  );

  return (
    <Page
      showBackButton
      title={t("_pages:accounts.title")}
      isLoading={isLoading}
      actions={pageToolbar}
      addOptions={{
        onClick: () => addAccount.openDialog(),
        disabled: isLoading,
        tooltip: t("_pages:accounts.add"),
      }}
      queryKey={AccountsQueryKeys.all().queryKey}
    >
      {!error ? (
        <>
          <MobileSelectionBar
            className="account-selection-bar"
            count={mobileSelection.selectedCount}
            multiActions={mobileSelection.multiActions}
            onActionClick={mobileSelection.onMultiActionClick}
            onCancel={mobileSelection.clearSelection}
          />
          <LocalSearchInput
            value={search.value}
            onChange={search.setValue}
            placeholder={t("_pages:accounts.search")}
          />
          <PrettyGrid
            data={items}
            className="accounts-grid"
            itemClassName="accounts-grid-item"
            hasMore={!!hasNextPage}
            loadingMore={isFetchingNextPage}
            onLoadMore={() => {
              if (!hasNextPage || isFetchingNextPage) return;
              void fetchNextPage();
            }}
            emptyComponent={
              search.query ? (
                <LocalSearchNoResults
                  query={search.query}
                  onClear={search.clear}
                />
              ) : (
                <EmptyList
                  title={t("_pages:accounts.emptyTitle")}
                  text={t("_pages:accounts.empty")}
                  actionLabel={t("_pages:accounts.add")}
                  disabled={isLoading}
                  onAction={() => addAccount.openDialog()}
                />
              )
            }
            renderComponent={(account) => {
              const actions = getActions(account);
              const deleteAction = getDeleteAction(actions);

              return (
                <AccountCard
                  actions={actions}
                  onClick={() =>
                    editAccount.openDialog({ id: account.id, entity: account })
                  }
                  selectionMode={mobileSelection.selectionMode}
                  selected={mobileSelection.isSelected(account.id)}
                  onSelect={mobileSelection.onToggleRowSelection}
                  onLongPress={mobileSelection.onLongPressRow}
                  swipeDeleteOpen={
                    !mobileSelection.selectionMode &&
                    accountSwipeDelete.swipedId === account.id
                  }
                  onSwipeDelete={
                    deleteAction
                      ? () => {
                          accountSwipeDelete.openSwipe(account.id);
                          deleteAction.onClick(account);
                        }
                      : undefined
                  }
                  {...account}
                />
              );
            }}
          />
          {/* Dialogs */}
          <AddAccountDialog {...addAccount} />
          <AddTransactionDialog {...addTransaction} />
          <TransferDialog {...transfer} />
          <EditAccountDialog {...editAccount} />
          <ConfirmationDialog
            {...deleteAccount}
            handleClose={accountSwipeDelete.handleDialogClose}
          />
          <ConfirmationDialog {...restoreAccount} />
          <ImportDialog {...importAccounts} />
          <AdjustBalanceDialog {...adjustBalance} />
          <AdjustRewardsDialog {...adjustRewards} />
        </>
      ) : (
        <QueryError error={error} />
      )}
    </Page>
  );
}
