import { useCallback, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faTags,
  faWandMagicSparkles,
} from "@fortawesome/free-solid-svg-icons";

// @sito-dashboard
import {
  Page,
  Empty,
  GlobalActions,
  useDeleteDialog,
  useRestoreDialog,
  useExportActionMutate,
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
  AddPrefabCategoriesDialog,
  AddTransactionCategoryDialog,
  CategoryGroupedList,
  CategoryListModeFab,
  PickModeFabs,
  TransactionCategoryCard,
  EditTransactionCategoryDialog,
  MoveToGroupDialog,
} from "./components";
import {
  LocalSearchInput,
  LocalSearchNoResults,
  MobileSelectionBar,
  QueryError,
} from "components";

// hooks
import {
  useInfiniteTransactionCategoriesList,
  useListSearch,
  TransactionCategoriesQueryKeys,
  useMobileNavbar,
  useMobileMultiSelection,
  useSwipeDeleteState,
  RESTORE_NAME_IN_USE_KEY,
  useMutationErrorHandler,
} from "hooks";
import {
  useAddPrefabCategoriesDialog,
  useAddTransactionCategoryDialog,
  useEditTransactionCategoryDialog,
  useMoveToGroupDialog,
  usePickMode,
  useCategoryListMode,
} from "./hooks";

// types
import type {
  TransactionCategoryDto,
  FilterTransactionCategoryDto,
  ImportPreviewTransactionCategoryDto,
} from "lib";
import { getDeleteAction } from "../../components/Card/utils";
import {
  Tables,
  TablesCamelCase,
  isFeatureDisabledBusinessError,
  defaultTransactionCategoriesListFilters,
  normalizeListFilters,
} from "lib";

export function TransactionCategories() {
  const { t } = useTranslation();
  const { showErrorNotification } = useNotification();

  const manager = useManager();

  const prefabCategories = useAddPrefabCategoriesDialog();

  const search = useListSearch();
  const searchFilters = useMemo(
    () =>
      search.query
        ? { ...defaultTransactionCategoriesListFilters, name: search.query }
        : defaultTransactionCategoriesListFilters,
    [search.query],
  );

  const {
    data,
    isLoading,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteTransactionCategoriesList({ filters: searchFilters });

  // Grouping needs every category: a leaf can sit on a later page than its
  // group. The list is small, so load all pages up front. With a search the
  // list stays flat (a match may not come with its group) and pages on scroll.
  const groupedView = !search.query;
  useEffect(() => {
    if (!groupedView || !hasNextPage || isFetchingNextPage) return;
    void fetchNextPage();
  }, [groupedView, hasNextPage, isFetchingNextPage, fetchNextPage]);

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

  const deleteTransactionCategory = useDeleteDialog({
    mutationFn: (dto) => manager.TransactionCategories.softDelete(dto),
    ...TransactionCategoriesQueryKeys.all(),
  });
  const transactionCategorySwipeDelete = useSwipeDeleteState(
    deleteTransactionCategory.handleClose,
  );

  const handleMutationError = useMutationErrorHandler();
  const restoreTransactionCategory = useRestoreDialog({
    mutationFn: (dto) => manager.TransactionCategories.restore(dto),
    onError: (restoreError) =>
      handleMutationError(restoreError, { uniqueKey: RESTORE_NAME_IN_USE_KEY }),
    ...TransactionCategoriesQueryKeys.all(),
  });

  const addTransactionCategory = useAddTransactionCategoryDialog();

  const editTransactionCategory = useEditTransactionCategoryDialog();

  const pickMode = usePickMode();
  const listMode = useCategoryListMode();
  const moveToGroup = useMoveToGroupDialog({ onMoved: pickMode.cancel });

  const exportTransactionCategory = useExportActionMutate({
    entity: Tables.TransactionCategories,
    mutationFn: () =>
      manager.TransactionCategories.export(
        normalizeListFilters(
          defaultTransactionCategoriesListFilters,
        ) as FilterTransactionCategoryDto,
      ),
  });

  const importTransactionCategories = useImportDialog<
    TransactionCategoryDto,
    ImportPreviewTransactionCategoryDto
  >({
    entity: TablesCamelCase.TransactionCategories,
    fileProcessor: (file, options) =>
      manager.TransactionCategories.processImport(file, options?.override),
    mutationFn: (dto) => manager.TransactionCategories.import(dto),
    ...TransactionCategoriesQueryKeys.all(),
  });

  // #endregion

  const getActions = useCallback(
    (record: TransactionCategoryDto) => [
      moveToGroup.action(record),
      deleteTransactionCategory.action(record),
      // restore defaults to multiple:false in the lib; enable batch restore
      // so deleted rows can be multi-selected and restored together
      { ...restoreTransactionCategory.action(record), multiple: true },
    ],
    [deleteTransactionCategory, moveToGroup, restoreTransactionCategory],
  );

  const mobileSelection = useMobileMultiSelection<TransactionCategoryDto>({
    items,
    getActions,
    onInteraction: transactionCategorySwipeDelete.resetSwipe,
  });

  const addTransactionCategoryAction = useMemo(
    () => ({
      icon: <FontAwesomeIcon icon={faPlus} />,
      id: GlobalActions.Add,
      disabled: isLoading,
      onClick: () => addTransactionCategory.openDialog(),
      tooltip: t("_pages:transactionCategories.add"),
    }),
    [addTransactionCategory, isLoading, t],
  );

  const prefabCategoriesAction = useMemo(
    () => ({
      icon: <FontAwesomeIcon icon={faWandMagicSparkles} />,
      id: "prefab-suggestions",
      disabled: isLoading,
      onClick: () => prefabCategories.openDialog(),
      tooltip: t("_pages:prefabs.trySuggestions"),
    }),
    [isLoading, prefabCategories, t],
  );

  const pageToolbar = useMemo(() => {
    return [
      prefabCategoriesAction,
      moveToGroup.toolbarAction(pickMode.start),
      exportTransactionCategory.action(),
      importTransactionCategories.action(),
    ];
  }, [
    exportTransactionCategory,
    importTransactionCategories,
    moveToGroup,
    pickMode.start,
    prefabCategoriesAction,
  ]);

  const mobilePageToolbar = useMemo(() => {
    return [
      moveToGroup.toolbarAction(pickMode.start),
      exportTransactionCategory.action(),
      importTransactionCategories.action(),
    ];
  }, [
    exportTransactionCategory,
    importTransactionCategories,
    moveToGroup,
    pickMode.start,
  ]);

  useMobileNavbar(t("_pages:transactionCategories.title"), mobilePageToolbar);

  const openAddCategoryRef = useRef(addTransactionCategory.openDialog);
  useEffect(() => {
    openAddCategoryRef.current = addTransactionCategory.openDialog;
  }, [addTransactionCategory.openDialog]);
  useRegisterBottomNavAction(
    useCallback(() => openAddCategoryRef.current(), []),
  );

  const emptyComponent = search.query ? (
    <LocalSearchNoResults
      query={search.query}
      onClear={search.clear}
      icon={faTags}
    />
  ) : (
    <Empty
      message={t("_pages:transactionCategories.empty")}
      iconProps={{
        icon: faTags,
        className: "transaction-categories-empty-icon",
      }}
      action={[addTransactionCategoryAction, prefabCategoriesAction]}
    />
  );

  const renderCard = (transactionCategory: TransactionCategoryDto) => {
    const actions = getActions(transactionCategory);
    const deleteAction = getDeleteAction(actions);

    return (
      <TransactionCategoryCard
        actions={actions}
        onClick={() =>
          editTransactionCategory.openDialog({
            id: transactionCategory.id,
            entity: transactionCategory,
          })
        }
        selectionMode={pickMode.active || mobileSelection.selectionMode}
        selected={
          pickMode.active
            ? pickMode.isPicked(transactionCategory.id)
            : mobileSelection.isSelected(transactionCategory.id)
        }
        onSelect={
          pickMode.active
            ? pickMode.toggle
            : mobileSelection.onToggleRowSelection
        }
        onLongPress={
          pickMode.active ? undefined : mobileSelection.onLongPressRow
        }
        swipeDeleteOpen={
          !pickMode.active &&
          !mobileSelection.selectionMode &&
          transactionCategorySwipeDelete.swipedId === transactionCategory.id
        }
        onSwipeDelete={
          deleteAction
            ? () => {
                transactionCategorySwipeDelete.openSwipe(
                  transactionCategory.id,
                );
                deleteAction.onClick(transactionCategory);
              }
            : undefined
        }
        {...transactionCategory}
      />
    );
  };

  return (
    <Page
      showBackButton
      title={t("_pages:transactionCategories.title")}
      isLoading={isLoading}
      actions={pageToolbar}
      addOptions={{
        onClick: () => addTransactionCategory.openDialog(),
        disabled: isLoading,
        tooltip: t("_pages:transactionCategories.add"),
      }}
      queryKey={TransactionCategoriesQueryKeys.all().queryKey}
    >
      {!error ? (
        <>
          <MobileSelectionBar
            className="transaction-category-selection-bar"
            count={mobileSelection.selectedCount}
            multiActions={mobileSelection.multiActions}
            onActionClick={mobileSelection.onMultiActionClick}
            onCancel={mobileSelection.clearSelection}
          />
          <LocalSearchInput
            value={search.value}
            onChange={search.setValue}
            placeholder={t("_pages:transactionCategories.search")}
          />
          {groupedView && items.length > 0 ? (
            <CategoryGroupedList
              items={items}
              mode={listMode.mode}
              renderCard={renderCard}
            />
          ) : (
            <PrettyGrid
              data={items}
              className="full-grid transaction-categories-grid"
              hasMore={!!hasNextPage}
              loadingMore={isFetchingNextPage}
              onLoadMore={() => {
                if (!hasNextPage || isFetchingNextPage) return;
                void fetchNextPage();
              }}
              emptyComponent={emptyComponent}
              renderComponent={renderCard}
            />
          )}
          {!pickMode.active && groupedView && items.length > 0 ? (
            <CategoryListModeFab
              mode={listMode.mode}
              onToggle={listMode.toggle}
            />
          ) : null}
          {pickMode.active ? (
            <PickModeFabs
              count={pickMode.pickedIds.length}
              onCancel={pickMode.cancel}
              onConfirm={() =>
                moveToGroup.openWith(
                  pickMode.pickedIds
                    .map((id) => items.find((item) => item.id === id))
                    .filter((item): item is TransactionCategoryDto => !!item),
                )
              }
            />
          ) : (
            <IconButton
              type="button"
              icon={faWandMagicSparkles}
              variant="submit"
              color="primary"
              disabled={isLoading}
              onClick={() => prefabCategories.openDialog()}
              aria-label={t("_pages:prefabs.trySuggestions")}
              className="mobile-fab"
            />
          )}
          {/* Dialogs */}
          <AddTransactionCategoryDialog {...addTransactionCategory} />
          <EditTransactionCategoryDialog {...editTransactionCategory} />
          <MoveToGroupDialog {...moveToGroup} />
          <ConfirmationDialog
            {...deleteTransactionCategory}
            handleClose={transactionCategorySwipeDelete.handleDialogClose}
          />
          <ConfirmationDialog {...restoreTransactionCategory} />
          <ImportDialog {...importTransactionCategories} />
          <AddPrefabCategoriesDialog {...prefabCategories} />
        </>
      ) : (
        <QueryError error={error} />
      )}
    </Page>
  );
}
