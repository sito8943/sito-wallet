import { useCallback, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faCoins,
  faWandMagicSparkles,
} from "@fortawesome/free-solid-svg-icons";

// @sito/dashboard-app
import {
  useDeleteDialog,
  useRestoreDialog,
  useExportActionMutate,
  Page,
  Empty,
  GlobalActions,
  ConfirmationDialog,
  ImportDialog,
  useImportDialog,
  PrettyGrid,
  useNotification,
  IconButton,
} from "@sito/dashboard-app";

// providers
import { useManager, useRegisterBottomNavAction } from "providers";

// components
import {
  AddCurrencyDialog,
  AddPrefabCurrenciesDialog,
  CurrencyCard,
  EditCurrencyDialog,
} from "./components";
import {
  LocalSearchInput,
  LocalSearchNoResults,
  MobileSelectionBar,
  QueryError,
} from "components";

// hooks
import {
  useInfiniteCurrenciesList,
  useListSearch,
  CurrenciesQueryKeys,
  useMobileNavbar,
  useMobileMultiSelection,
  useSwipeDeleteState,
  RESTORE_NAME_IN_USE_KEY,
  useMutationErrorHandler,
} from "hooks";
import {
  useAddCurrency,
  useAddPrefabCurrenciesDialog,
  useEditCurrency,
} from "./hooks";

// types
import type {
  CurrencyDto,
  FilterCurrencyDto,
  ImportPreviewCurrencyDto,
} from "lib";
import { getDeleteAction } from "../../components/Card/utils";
import {
  Tables,
  isFeatureDisabledBusinessError,
  defaultCurrenciesListFilters,
  normalizeListFilters,
} from "lib";

export function Currencies() {
  const { t } = useTranslation();
  const { showErrorNotification } = useNotification();

  const manager = useManager();

  const prefabCurrencies = useAddPrefabCurrenciesDialog();

  const search = useListSearch();
  const searchFilters = useMemo(
    () =>
      search.query
        ? { ...defaultCurrenciesListFilters, name: search.query }
        : defaultCurrenciesListFilters,
    [search.query],
  );

  const {
    data,
    isLoading,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteCurrenciesList({ filters: searchFilters });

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

  const deleteCurrency = useDeleteDialog({
    mutationFn: (dto) => manager.Currencies.softDelete(dto),
    ...CurrenciesQueryKeys.all(),
  });
  const currencySwipeDelete = useSwipeDeleteState(deleteCurrency.handleClose);

  const handleMutationError = useMutationErrorHandler();
  const restoreCurrency = useRestoreDialog({
    mutationFn: (dto) => manager.Currencies.restore(dto),
    onError: (restoreError) =>
      handleMutationError(restoreError, { uniqueKey: RESTORE_NAME_IN_USE_KEY }),
    ...CurrenciesQueryKeys.all(),
  });

  const addCurrency = useAddCurrency();

  const editCurrency = useEditCurrency();

  const exportCurrency = useExportActionMutate({
    entity: Tables.Currencies,
    mutationFn: () =>
      manager.Currencies.export(
        normalizeListFilters(defaultCurrenciesListFilters) as FilterCurrencyDto,
      ),
  });

  const importCurrencies = useImportDialog<
    CurrencyDto,
    ImportPreviewCurrencyDto
  >({
    entity: Tables.Currencies,
    fileProcessor: (file, options) =>
      manager.Currencies.processImport(file, options?.override),
    mutationFn: (dto) => manager.Currencies.import(dto),
    /*  renderCustomPreview: (
      items: ImportPreviewCurrencyDto[] | null | undefined,
    ) => <CurrencyTable items={items} />, */
    ...CurrenciesQueryKeys.all(),
  });

  // #endregion

  const getActions = useCallback(
    (record: CurrencyDto) => [
      deleteCurrency.action(record),
      // restore defaults to multiple:false in the lib; enable batch restore
      { ...restoreCurrency.action(record), multiple: true },
    ],
    [deleteCurrency, restoreCurrency],
  );

  const mobileSelection = useMobileMultiSelection<CurrencyDto>({
    items,
    getActions,
    onInteraction: currencySwipeDelete.resetSwipe,
  });

  const addCurrencyAction = useMemo(
    () => ({
      icon: <FontAwesomeIcon icon={faPlus} />,
      id: GlobalActions.Add,
      disabled: isLoading,
      onClick: () => addCurrency.openDialog(),
      tooltip: t("_pages:currencies.add"),
    }),
    [addCurrency, isLoading, t],
  );

  const prefabCurrenciesAction = useMemo(
    () => ({
      icon: <FontAwesomeIcon icon={faWandMagicSparkles} />,
      id: "prefab-suggestions",
      disabled: isLoading,
      onClick: () => prefabCurrencies.openDialog(),
      tooltip: t("_pages:prefabs.trySuggestions"),
    }),
    [isLoading, prefabCurrencies, t],
  );

  const pageToolbar = useMemo(() => {
    return [
      prefabCurrenciesAction,
      exportCurrency.action(),
      importCurrencies.action(),
    ];
  }, [exportCurrency, importCurrencies, prefabCurrenciesAction]);

  const mobilePageToolbar = useMemo(() => {
    return [exportCurrency.action(), importCurrencies.action()];
  }, [exportCurrency, importCurrencies]);

  useMobileNavbar(t("_pages:currencies.title"), mobilePageToolbar);

  const openAddCurrencyRef = useRef(addCurrency.openDialog);
  useEffect(() => {
    openAddCurrencyRef.current = addCurrency.openDialog;
  }, [addCurrency.openDialog]);
  useRegisterBottomNavAction(
    useCallback(() => openAddCurrencyRef.current(), []),
  );

  return (
    <Page
      showBackButton
      title={t("_pages:currencies.title")}
      isLoading={isLoading}
      actions={pageToolbar}
      addOptions={{
        onClick: () => addCurrency.openDialog(),
        disabled: isLoading,
        tooltip: t("_pages:currencies.add"),
      }}
      queryKey={CurrenciesQueryKeys.all().queryKey}
    >
      {!error ? (
        <>
          <MobileSelectionBar
            className="currency-selection-bar"
            count={mobileSelection.selectedCount}
            multiActions={mobileSelection.multiActions}
            onActionClick={mobileSelection.onMultiActionClick}
            onCancel={mobileSelection.clearSelection}
          />
          <LocalSearchInput
            value={search.value}
            onChange={search.setValue}
            placeholder={t("_pages:currencies.search")}
          />
          <PrettyGrid
            data={items}
            className="currencies-grid full-grid"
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
                  icon={faCoins}
                />
              ) : (
                <Empty
                  message={t("_pages:currencies.empty")}
                  iconProps={{
                    icon: faCoins,
                    className: "currencies-empty-icon",
                  }}
                  action={[addCurrencyAction, prefabCurrenciesAction]}
                />
              )
            }
            renderComponent={(account) => {
              const actions = getActions(account);
              const deleteAction = getDeleteAction(actions);

              return (
                <CurrencyCard
                  actions={actions}
                  onClick={() =>
                    editCurrency.openDialog({ id: account.id, entity: account })
                  }
                  selectionMode={mobileSelection.selectionMode}
                  selected={mobileSelection.isSelected(account.id)}
                  onSelect={mobileSelection.onToggleRowSelection}
                  onLongPress={mobileSelection.onLongPressRow}
                  swipeDeleteOpen={
                    !mobileSelection.selectionMode &&
                    currencySwipeDelete.swipedId === account.id
                  }
                  onSwipeDelete={
                    deleteAction
                      ? () => {
                          currencySwipeDelete.openSwipe(account.id);
                          deleteAction.onClick(account);
                        }
                      : undefined
                  }
                  {...account}
                />
              );
            }}
          />
          <IconButton
            type="button"
            icon={faWandMagicSparkles}
            variant="submit"
            color="primary"
            disabled={isLoading}
            onClick={() => prefabCurrencies.openDialog()}
            aria-label={t("_pages:prefabs.trySuggestions")}
            className="mobile-fab"
          />
          {/* Dialogs */}
          <AddCurrencyDialog {...addCurrency} />
          <EditCurrencyDialog {...editCurrency} />
          <ConfirmationDialog
            {...deleteCurrency}
            handleClose={currencySwipeDelete.handleDialogClose}
          />
          <ConfirmationDialog {...restoreCurrency} />
          <ImportDialog {...importCurrencies} />
          <AddPrefabCurrenciesDialog {...prefabCurrencies} />
        </>
      ) : (
        <QueryError error={error} />
      )}
    </Page>
  );
}
