import loadable from "@loadable/component";
import { useLocation, useNavigate } from "react-router-dom";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";

// @sito-dashboard-app
import {
  Page,
  useDeleteDialog,
  useExportDialog,
  useRestoreDialog,
  ConfirmationDialog,
  useTableOptions,
  Empty,
  ExportDialog,
  GlobalActions,
  ImportDialog,
  useImportDialog,
  useNotification,
  SortOrder,
} from "@sito/dashboard-app";

// icons
import { faPlus, faReceipt, faWallet } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

// hooks
import {
  useEditTransaction,
  useAssignTransactionAccountAction,
  useAssignTransactionCategoryAction,
  useQuickAddTransaction,
} from "./hooks";
import { useAddAccountDialog } from "../Accounts/hooks";
import { useEditTransactionCategoryDialog } from "../TransactionCategories/hooks";
import {
  AccountsQueryKeys,
  ProductsQueryKeys,
  PurchaseProvidersQueryKeys,
  TransactionsQueryKeys,
  useMobileNavbar,
  usePersistedTableOptions,
  useSwipeDeleteState,
} from "hooks";
import { useAccountsList } from "../../hooks/queries/useAccountsList";
import { useHideDeletedEntitiesPreference } from "../../hooks/queries/useHideDeletedEntitiesPreference";
import { useTransactionCategoriesCommon } from "../../hooks/queries/useTransactionCategoriesCommon";

// components
import {
  AddTransactionDialog,
  AssignAccountDialog,
  AssignCategoryDialog,
  EditTransactionDialog,
  RECEIPT_SCAN_INPUT_ID,
  ReceiptScanFab,
  TransactionGrid,
  TransactionTable,
  WeeklyTransactionsDialog,
} from "./components";
import { AddAccountDialog } from "../Accounts";
import { EditTransactionCategoryDialog } from "../TransactionCategories/components";

// lib
import type {
  TransactionDto,
  ImportPreviewTransactionDto,
  CommonAccountDto,
} from "lib";
import {
  Tables,
  TransactionType,
  isFeatureDisabledBusinessError,
  applyHideDeletedEntitiesPreference,
  normalizeListFilters,
  RouteQueryParam,
  getTransactionsRouteWithAccountId,
  sortAccountsByPosition,
} from "lib";

// providers
import { useRegisterBottomNavAction, useManager } from "providers";

// constants
import { TRANSACTIONS_DEFAULT_SORTING } from "./constants";

// styles
import "./styles.css";

// lazy
const WeeklySummarySection = loadable(
  () => import("./sections/WeeklySummarySection"),
);
const TransactionsDesktopSection = loadable(
  () => import("./sections/TransactionsDesktopSection"),
);
const TransactionsMobileSection = loadable(
  () => import("./sections/TransactionsMobileSection"),
);

const isMobile = window.innerWidth <= 640;

export function Transactions() {
  const { t } = useTranslation();
  const { showErrorNotification, showSuccessNotification } = useNotification();

  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const tabValue = useMemo(() => {
    const search = new URLSearchParams(location.search);
    const value = search.get(RouteQueryParam.accountId);
    if (!value) return undefined;

    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }, [location.search]);

  const manager = useManager();
  const hideDeletedEntities = useHideDeletedEntitiesPreference();

  const [showFilters, setShowFilters] = useState(false);
  const [weeklyTransactionsDialog, setWeeklyTransactionsDialog] = useState<{
    open: boolean;
    type: TransactionType;
    accountId?: number;
    title: string;
  }>({
    open: false,
    type: TransactionType.Out,
    accountId: undefined,
    title: "",
  });

  // #region categories

  const editTransactionCategory = useEditTransactionCategoryDialog();

  const categories = useTransactionCategoriesCommon();

  const parsedCategories = categories.data?.map((category) => ({
    ...category,
    name: category.auto
      ? t("_entities:transactionCategory.name.init")
      : category.name,
  }));

  // #endregion categories

  // #region accounts

  const {
    data: accountsData,
    isLoading: isAccountLoading,
    error: accountError,
  } = useAccountsList({
    query: {
      sortingBy: "updatedAt",
      sortingOrder: SortOrder.DESC,
    },
  });

  // Carousel order follows the manual position (Android), then name.
  const accounts = useMemo(
    () =>
      accountsData
        ? { ...accountsData, items: sortAccountsByPosition(accountsData.items) }
        : accountsData,
    [accountsData],
  );

  useEffect(() => {
    if (
      !isFeatureDisabledBusinessError(accountError) &&
      !isFeatureDisabledBusinessError(categories.error)
    ) {
      return;
    }

    showErrorNotification({
      message: t("_pages:featureFlags.moduleUnavailable"),
    });
  }, [accountError, categories.error, showErrorNotification, t]);

  const selectedAccount = useMemo(() => {
    if (accounts) {
      return tabValue
        ? (accounts.items.find((account) => account.id === Number(tabValue)) ??
            null)
        : (accounts.items[0] ?? null);
    }
  }, [accounts, tabValue]);

  // Newest first by transaction date (the table provider defaults to id,
  // i.e. creation order, which drifts as soon as a date is edited).
  usePersistedTableOptions(
    "transactions",
    selectedAccount?.id,
    TRANSACTIONS_DEFAULT_SORTING,
  );

  const addAccount = useAddAccountDialog();

  // #endregion accounts

  // #region actions

  const deleteTransaction = useDeleteDialog({
    mutationFn: (data) => manager.Transactions.softDelete(data),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ ...AccountsQueryKeys.all() }),
        // Products and sellers carry a transaction count.
        queryClient.invalidateQueries({ ...ProductsQueryKeys.all() }),
        queryClient.invalidateQueries({ ...PurchaseProvidersQueryKeys.all() }),
        queryClient.invalidateQueries({
          queryKey: [...TransactionsQueryKeys.all().queryKey, "weekly"],
        }),
        queryClient.invalidateQueries({
          queryKey: [...TransactionsQueryKeys.all().queryKey, "groupedByType"],
        }),
        queryClient.invalidateQueries({
          queryKey: [...TransactionsQueryKeys.all().queryKey, "typeResume"],
        }),
        queryClient.invalidateQueries({
          queryKey: [
            ...TransactionsQueryKeys.all().queryKey,
            "typeResumeBatch",
          ],
        }),
      ]);
    },
    ...TransactionsQueryKeys.all(),
  });
  const transactionSwipeDelete = useSwipeDeleteState(
    deleteTransaction.handleClose,
  );
  const { resetSwipe: resetTransactionSwipe } = transactionSwipeDelete;

  const restoreTransaction = useRestoreDialog({
    mutationFn: (data) => manager.Transactions.restore(data),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ ...AccountsQueryKeys.all() }),
        // Products and sellers carry a transaction count.
        queryClient.invalidateQueries({ ...ProductsQueryKeys.all() }),
        queryClient.invalidateQueries({ ...PurchaseProvidersQueryKeys.all() }),
        queryClient.invalidateQueries({
          queryKey: [...TransactionsQueryKeys.all().queryKey, "weekly"],
        }),
        queryClient.invalidateQueries({
          queryKey: [...TransactionsQueryKeys.all().queryKey, "groupedByType"],
        }),
        queryClient.invalidateQueries({
          queryKey: [...TransactionsQueryKeys.all().queryKey, "typeResume"],
        }),
        queryClient.invalidateQueries({
          queryKey: [
            ...TransactionsQueryKeys.all().queryKey,
            "typeResumeBatch",
          ],
        }),
      ]);
    },
    ...TransactionsQueryKeys.all(),
  });

  // A scanned receipt opens "new transaction" already filled in.
  const { addTransaction, receiptScan } = useQuickAddTransaction({
    account: (selectedAccount as CommonAccountDto) ?? null,
  });

  const editTransaction = useEditTransaction();
  const openSearchedTransaction = useRef(editTransaction.openDialog);
  openSearchedTransaction.current = editTransaction.openDialog;

  useEffect(() => {
    const search = new URLSearchParams(location.search);
    const value = search.get(RouteQueryParam.transactionId);
    if (!value) return;
    const id = Number(value);
    search.delete(RouteQueryParam.transactionId);
    navigate(
      { pathname: location.pathname, search: search.toString() },
      { replace: true },
    );
    if (Number.isSafeInteger(id) && id > 0) {
      openSearchedTransaction.current(id);
    }
  }, [location.pathname, location.search, navigate]);

  const assignTransactionAccount = useAssignTransactionAccountAction();
  const assignTransactionCategory = useAssignTransactionCategoryAction();

  const { filters } = useTableOptions();

  const exportTransactions = useExportDialog<
    TransactionDto,
    { includeCurrentAccount: boolean }
  >({
    entity: Tables.Transactions,
    defaultExtra: { includeCurrentAccount: true },
    mutationFn: ({ includeCurrentAccount }) => {
      const baseFilters = { ...filters };
      if (includeCurrentAccount) baseFilters.accountId = selectedAccount?.id;
      else delete baseFilters.accountId;

      return manager.Transactions.export(
        applyHideDeletedEntitiesPreference(
          normalizeListFilters(baseFilters as Record<string, unknown>),
          hideDeletedEntities,
        ),
      );
    },
    onSuccess: (data) => {
      const json = JSON.stringify(data, null, 2);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${Tables.Transactions}.json`;
      anchor.click();
      URL.revokeObjectURL(url);
      showSuccessNotification({
        message: t("_pages:common.actions.export.successMessage"),
      });
    },
    renderExtraFields: ({ values, setValue }) => (
      <label className="transactions-export-toggle">
        <input
          type="checkbox"
          checked={values.includeCurrentAccount}
          onChange={(e) => setValue("includeCurrentAccount", e.target.checked)}
          className="transactions-export-toggle-input"
        />
        <span className="transactions-export-toggle-text">
          {t("_pages:transactions.export.includeCurrentAccount")}
        </span>
      </label>
    ),
  });

  const handleTransactionProcess = useCallback(
    (file: File, options?: { override?: boolean }) =>
      manager.Transactions.processImport(file, options?.override),
    [manager],
  );

  const importTransactions = useImportDialog<
    TransactionDto,
    ImportPreviewTransactionDto
  >({
    entity: Tables.Transactions,
    fileProcessor: handleTransactionProcess,
    mutationFn: (data) => manager.Transactions.import(data),
    // Imported transactions move account balances (and savings projections).
    onSuccess: async () => {
      await queryClient.invalidateQueries({ ...AccountsQueryKeys.all() });
    },
    ...TransactionsQueryKeys.all(),
  });

  // #endregion

  const getTableActions = useCallback(
    (record: TransactionDto) => [
      assignTransactionCategory.action(record),
      assignTransactionAccount.action(record),
      editTransaction.action(record),
      deleteTransaction.action(record),
      // restore defaults to multiple:false in the lib; enable batch restore
      { ...restoreTransaction.action(record), multiple: true },
    ],
    [
      assignTransactionCategory,
      assignTransactionAccount,
      deleteTransaction,
      editTransaction,
      restoreTransaction,
    ],
  );

  const getGridActions = useCallback(
    (record: TransactionDto) => [
      assignTransactionCategory.action(record),
      assignTransactionAccount.action(record),
      deleteTransaction.action(record),
      // restore defaults to multiple:false in the lib; enable batch restore
      { ...restoreTransaction.action(record), multiple: true },
    ],
    [
      assignTransactionAccount,
      assignTransactionCategory,
      deleteTransaction,
      restoreTransaction,
    ],
  );

  const openAddTransaction = useCallback(
    () => addTransaction.openDialog(),
    [addTransaction],
  );

  const accountDesktopTabs = useMemo(() => {
    return (
      accounts?.items?.map((item) => ({
        id: item.id,
        label: item.name,
        to: getTransactionsRouteWithAccountId(item.id),
        content: (
          <TransactionTable
            accountId={item.id}
            categories={parsedCategories ?? []}
            getActions={getTableActions}
            editAction={editTransaction}
            hideDeletedEntities={hideDeletedEntities}
            showFilters={showFilters}
            setShowFilters={setShowFilters}
            onCategoryClick={editTransactionCategory.openDialog}
            onAddTransaction={openAddTransaction}
          />
        ),
      })) ?? []
    );
  }, [
    accounts?.items,
    editTransaction,
    editTransactionCategory.openDialog,
    getTableActions,
    hideDeletedEntities,
    openAddTransaction,
    parsedCategories,
    showFilters,
  ]);

  const accountMobileTabs = useMemo(() => {
    return (
      accounts?.items?.map((item) => ({
        id: item.id,
        label: item.name,
        content: (
          <TransactionGrid
            accountId={item.id}
            categories={parsedCategories ?? []}
            getActions={getGridActions}
            editAction={editTransaction}
            swipedTransactionId={transactionSwipeDelete.swipedId}
            hideDeletedEntities={hideDeletedEntities}
            showFilters={showFilters}
            setShowFilters={setShowFilters}
            onAddTransaction={openAddTransaction}
            onSwipeDeleteTrigger={transactionSwipeDelete.openSwipe}
            onSwipeDeleteReset={resetTransactionSwipe}
          />
        ),
      })) ?? []
    );
  }, [
    accounts?.items,
    editTransaction,
    getGridActions,
    hideDeletedEntities,
    openAddTransaction,
    parsedCategories,
    showFilters,
    setShowFilters,
    transactionSwipeDelete.openSwipe,
    resetTransactionSwipe,
    transactionSwipeDelete.swipedId,
  ]);

  const pageToolbar = useMemo(() => {
    return [exportTransactions.action(), importTransactions.action()];
  }, [exportTransactions, importTransactions]);

  // On mobile the scan is a FAB; on desktop it's a toolbar action.
  const desktopToolbar = useMemo(
    () => [
      {
        id: "scan-receipt",
        icon: <FontAwesomeIcon icon={faReceipt} />,
        disabled: isAccountLoading || receiptScan.isScanning,
        onClick: () => document.getElementById(RECEIPT_SCAN_INPUT_ID)?.click(),
        tooltip: t("_pages:transactions.receipt.scan"),
      },
      ...pageToolbar,
    ],
    [isAccountLoading, pageToolbar, receiptScan.isScanning, t],
  );

  useMobileNavbar(t("_pages:transactions.title"), pageToolbar);

  const openAddTransactionRef = useRef(addTransaction.openDialog);
  useEffect(() => {
    openAddTransactionRef.current = addTransaction.openDialog;
  }, [addTransaction.openDialog]);
  useRegisterBottomNavAction(
    useCallback(() => openAddTransactionRef.current(), []),
  );

  const noAccounts = useMemo(() => {
    return accountDesktopTabs.length === 0 || accountMobileTabs.length === 0;
  }, [accountDesktopTabs, accountMobileTabs]);

  const handleAccountChange = useCallback(
    (accountId: number) => {
      if (!accountId) return;

      resetTransactionSwipe();

      const nextSearch = new URLSearchParams(location.search);
      nextSearch.set(RouteQueryParam.accountId, String(accountId));

      navigate(
        {
          pathname: location.pathname,
          search: `?${nextSearch.toString()}`,
        },
        { replace: true, preventScrollReset: true },
      );
    },
    [location.pathname, location.search, navigate, resetTransactionSwipe],
  );

  const handleOpenWeeklyTransactions = useCallback(
    (type: TransactionType) => {
      if (!selectedAccount?.id) return;

      setWeeklyTransactionsDialog({
        open: true,
        type,
        accountId: selectedAccount.id,
        title:
          type === TransactionType.Out
            ? t("_pages:transactions.cards.weeklySpent.title")
            : t("_pages:transactions.cards.weeklyIncoming.title"),
      });
    },
    [selectedAccount, t],
  );

  const handleCloseWeeklyTransactions = useCallback(() => {
    setWeeklyTransactionsDialog((previous) => ({
      ...previous,
      open: false,
    }));
  }, []);

  return (
    <Page
      showBackButton
      title={t("_pages:transactions.title")}
      className="transactions-page"
      isLoading={isAccountLoading || categories.isLoading}
      actions={desktopToolbar}
      addOptions={{
        onClick: () => addTransaction.openDialog(),
        disabled: isAccountLoading,
        tooltip: t("_pages:transactions.add"),
      }}
      filterOptions={{
        onClick: () => {
          if (!showFilters) setTimeout(() => setShowFilters(true), 0);
          else setShowFilters(false);
        },
        disabled: isAccountLoading,
        tooltip: t("_accessibility:buttons.filters"),
      }}
      queryKey={TransactionsQueryKeys.all().queryKey}
    >
      <WeeklySummarySection
        selectedAccount={selectedAccount}
        onOpenWeeklyTransactions={handleOpenWeeklyTransactions}
      />

      {noAccounts ? (
        <Empty
          message={t("_pages:accounts.empty")}
          iconProps={{
            icon: faWallet,
            className: "transactions-empty-icon",
          }}
          action={{
            icon: <FontAwesomeIcon icon={faPlus} />,
            id: GlobalActions.Add,
            disabled: isAccountLoading,
            onClick: () => addAccount.openDialog(),
            tooltip: t("_pages:accounts.add"),
          }}
        />
      ) : (
        <>
          {isMobile ? (
            <TransactionsMobileSection
              accounts={accounts?.items ?? []}
              selectedAccount={selectedAccount}
              isAccountLoading={isAccountLoading}
              accountError={accountError}
              onAccountChange={handleAccountChange}
              onOpenFilters={() => setShowFilters(true)}
              tabValue={tabValue}
              tabs={accountMobileTabs}
            />
          ) : (
            <TransactionsDesktopSection
              tabValue={tabValue}
              tabs={accountDesktopTabs}
            />
          )}
        </>
      )}

      {/* Dialogs */}
      <AddAccountDialog {...addAccount} />
      <EditTransactionDialog {...editTransaction} />
      <AddTransactionDialog {...addTransaction} />
      <ReceiptScanFab
        onScan={receiptScan.scan}
        isScanning={receiptScan.isScanning}
        disabled={isAccountLoading}
      />
      <ConfirmationDialog
        {...deleteTransaction}
        handleClose={transactionSwipeDelete.handleDialogClose}
      />
      <ConfirmationDialog {...restoreTransaction} />
      <ImportDialog {...importTransactions} />
      <ExportDialog
        {...exportTransactions}
        title={t("_pages:transactions.export.title")}
      />
      <AssignAccountDialog {...assignTransactionAccount} />
      <AssignCategoryDialog {...assignTransactionCategory} />
      <EditTransactionCategoryDialog {...editTransactionCategory} />
      <WeeklyTransactionsDialog
        open={weeklyTransactionsDialog.open}
        onClose={handleCloseWeeklyTransactions}
        accountId={weeklyTransactionsDialog.accountId}
        type={weeklyTransactionsDialog.type}
        title={weeklyTransactionsDialog.title}
        getActions={getGridActions}
        onTransactionClick={editTransaction.openDialog}
      />
    </Page>
  );
}
