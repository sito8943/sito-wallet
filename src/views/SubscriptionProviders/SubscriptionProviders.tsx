import { useCallback, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faBuilding,
  faWandMagicSparkles,
} from "@fortawesome/free-solid-svg-icons";

import {
  ConfirmationDialog,
  Empty,
  GlobalActions,
  ImportDialog,
  Page,
  PrettyGrid,
  useDeleteDialog,
  useExportActionMutate,
  IconButton,
  useImportDialog,
  useNotification,
  useRestoreDialog,
} from "@sito/dashboard-app";

import {
  SubscriptionProvidersQueryKeys,
  useInfiniteSubscriptionProvidersList,
  useListSearch,
  useMobileMultiSelection,
  useMobileNavbar,
  useSwipeDeleteState,
  RESTORE_NAME_IN_USE_KEY,
  useMutationErrorHandler,
  useCounterpartAction,
  useDeleteCounterpart,
} from "hooks";
import {
  LocalSearchInput,
  LocalSearchNoResults,
  MobileSelectionBar,
  QueryError,
} from "components";
import { useManager, useRegisterBottomNavAction } from "providers";

import type {
  ImportPreviewSubscriptionProviderDto,
  SubscriptionProviderDto,
} from "lib";
import { getDeleteAction } from "../../components/Card/utils";
import {
  Tables,
  TablesCamelCase,
  defaultSubscriptionProvidersListFilters,
  isFeatureDisabledBusinessError,
  normalizeListFilters,
} from "lib";

import {
  AddPrefabSubscriptionProvidersDialog,
  AddSubscriptionProviderDialog,
  EditSubscriptionProviderDialog,
  SubscriptionProviderCard,
} from "./components";
import {
  useAddPrefabSubscriptionProvidersDialog,
  useAddSubscriptionProviderDialog,
  useEditSubscriptionProviderDialog,
} from "./hooks";

export function SubscriptionProviders() {
  const { t } = useTranslation();
  const { showErrorNotification } = useNotification();

  const manager = useManager();
  const subscriptionProvidersClient =
    "SubscriptionProviders" in manager ? manager.SubscriptionProviders : null;

  const prefabSubscriptionProviders = useAddPrefabSubscriptionProvidersDialog();

  const search = useListSearch();
  const searchFilters = useMemo(
    () =>
      search.query
        ? { ...defaultSubscriptionProvidersListFilters, name: search.query }
        : defaultSubscriptionProvidersListFilters,
    [search.query],
  );

  const {
    data,
    isLoading,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteSubscriptionProvidersList({ filters: searchFilters });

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

  const deleteSeller = useDeleteCounterpart("provider");
  const createSeller =
    useCounterpartAction<SubscriptionProviderDto>("provider");

  const deleteSubscriptionProvider = useDeleteDialog({
    onSuccess: () => void deleteSeller.afterDelete(),
    mutationFn: async (ids) => {
      deleteSeller.remember(ids, items);
      if (!subscriptionProvidersClient) {
        throw new Error("subscriptions.featureDisabled");
      }

      return await subscriptionProvidersClient.softDelete(ids);
    },
    ...SubscriptionProvidersQueryKeys.all(),
  });
  const subscriptionProviderSwipeDelete = useSwipeDeleteState(
    deleteSubscriptionProvider.handleClose,
  );

  const handleMutationError = useMutationErrorHandler();
  const restoreSubscriptionProvider = useRestoreDialog({
    mutationFn: async (ids) => {
      if (!subscriptionProvidersClient) {
        throw new Error("subscriptions.featureDisabled");
      }

      return await subscriptionProvidersClient.restore(ids);
    },
    onError: (restoreError) =>
      handleMutationError(restoreError, { uniqueKey: RESTORE_NAME_IN_USE_KEY }),
    ...SubscriptionProvidersQueryKeys.all(),
  });

  const addSubscriptionProvider = useAddSubscriptionProviderDialog();
  const editSubscriptionProvider = useEditSubscriptionProviderDialog();

  const exportSubscriptionProviders = useExportActionMutate({
    entity: Tables.SubscriptionProviders,
    mutationFn: async () => {
      if (!subscriptionProvidersClient) {
        throw new Error("subscriptions.featureDisabled");
      }

      return await subscriptionProvidersClient.export(
        normalizeListFilters(defaultSubscriptionProvidersListFilters),
      );
    },
  });

  const importSubscriptionProviders = useImportDialog<
    SubscriptionProviderDto,
    ImportPreviewSubscriptionProviderDto
  >({
    entity: TablesCamelCase.SubscriptionProviders,
    fileProcessor: async (file, options) => {
      if (!subscriptionProvidersClient) {
        throw new Error("subscriptions.featureDisabled");
      }

      return await subscriptionProvidersClient.processImport(
        file,
        options?.override,
      );
    },
    mutationFn: async (dto) => {
      if (!subscriptionProvidersClient) {
        throw new Error("subscriptions.featureDisabled");
      }

      return await subscriptionProvidersClient.import(dto);
    },
    ...SubscriptionProvidersQueryKeys.all(),
  });

  const getActions = useCallback(
    (record: SubscriptionProviderDto) => [
      createSeller.action(record),
      deleteSubscriptionProvider.action(record),
      // restore defaults to multiple:false in the lib; enable batch restore
      { ...restoreSubscriptionProvider.action(record), multiple: true },
    ],
    [createSeller, deleteSubscriptionProvider, restoreSubscriptionProvider],
  );

  const mobileSelection = useMobileMultiSelection<SubscriptionProviderDto>({
    items,
    getActions,
    onInteraction: subscriptionProviderSwipeDelete.resetSwipe,
  });

  const addSubscriptionProviderAction = useMemo(
    () => ({
      icon: <FontAwesomeIcon icon={faPlus} />,
      id: GlobalActions.Add,
      disabled: isLoading || !subscriptionProvidersClient,
      onClick: () => addSubscriptionProvider.openDialog(),
      tooltip: t("_pages:subscriptionProviders.add"),
    }),
    [addSubscriptionProvider, isLoading, subscriptionProvidersClient, t],
  );

  const prefabSubscriptionProvidersAction = useMemo(
    () => ({
      icon: <FontAwesomeIcon icon={faWandMagicSparkles} />,
      id: "prefab-suggestions",
      disabled: isLoading || !subscriptionProvidersClient,
      onClick: () => prefabSubscriptionProviders.openDialog(),
      tooltip: t("_pages:prefabs.trySuggestions"),
    }),
    [isLoading, prefabSubscriptionProviders, subscriptionProvidersClient, t],
  );

  const pageToolbar = useMemo(
    () =>
      subscriptionProvidersClient
        ? [
            prefabSubscriptionProvidersAction,
            exportSubscriptionProviders.action(),
            importSubscriptionProviders.action(),
          ]
        : [],
    [
      exportSubscriptionProviders,
      importSubscriptionProviders,
      prefabSubscriptionProvidersAction,
      subscriptionProvidersClient,
    ],
  );

  const mobilePageToolbar = useMemo(
    () =>
      subscriptionProvidersClient
        ? [
            exportSubscriptionProviders.action(),
            importSubscriptionProviders.action(),
          ]
        : [],
    [
      exportSubscriptionProviders,
      importSubscriptionProviders,
      subscriptionProvidersClient,
    ],
  );

  useMobileNavbar(t("_pages:subscriptionProviders.title"), mobilePageToolbar);

  const openAddSubscriptionProviderRef = useRef(
    addSubscriptionProvider.openDialog,
  );
  useEffect(() => {
    openAddSubscriptionProviderRef.current = addSubscriptionProvider.openDialog;
  }, [addSubscriptionProvider.openDialog]);

  useRegisterBottomNavAction(
    useCallback(() => {
      if (!subscriptionProvidersClient) return;
      openAddSubscriptionProviderRef.current();
    }, [subscriptionProvidersClient]),
  );

  return (
    <Page
      showBackButton
      title={t("_pages:subscriptionProviders.title")}
      isLoading={isLoading}
      actions={pageToolbar}
      addOptions={{
        onClick: () => addSubscriptionProvider.openDialog(),
        disabled: isLoading || !subscriptionProvidersClient,
        tooltip: t("_pages:subscriptionProviders.add"),
      }}
      queryKey={SubscriptionProvidersQueryKeys.all().queryKey}
    >
      {!error ? (
        <>
          <MobileSelectionBar
            className="subscription-provider-selection-bar"
            count={mobileSelection.selectedCount}
            multiActions={mobileSelection.multiActions}
            onActionClick={mobileSelection.onMultiActionClick}
            onCancel={mobileSelection.clearSelection}
          />
          <LocalSearchInput
            value={search.value}
            onChange={search.setValue}
            placeholder={t("_pages:subscriptionProviders.search")}
          />
          <PrettyGrid
            data={items}
            className="full-grid subscription-providers-grid"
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
                  icon={faBuilding}
                />
              ) : (
                <Empty
                  message={t("_pages:subscriptionProviders.empty")}
                  iconProps={{
                    icon: faBuilding,
                    className: "subscription-providers-empty-icon",
                  }}
                  action={[
                    addSubscriptionProviderAction,
                    prefabSubscriptionProvidersAction,
                  ]}
                />
              )
            }
            renderComponent={(subscriptionProvider) => {
              const actions = getActions(subscriptionProvider);
              const deleteAction = getDeleteAction(actions);

              return (
                <SubscriptionProviderCard
                  actions={actions}
                  onClick={() =>
                    editSubscriptionProvider.openDialog({
                      id: subscriptionProvider.id,
                      entity: subscriptionProvider,
                    })
                  }
                  selectionMode={mobileSelection.selectionMode}
                  selected={mobileSelection.isSelected(subscriptionProvider.id)}
                  onSelect={mobileSelection.onToggleRowSelection}
                  onLongPress={mobileSelection.onLongPressRow}
                  swipeDeleteOpen={
                    !mobileSelection.selectionMode &&
                    subscriptionProviderSwipeDelete.swipedId ===
                      subscriptionProvider.id
                  }
                  onSwipeDelete={
                    deleteAction
                      ? () => {
                          subscriptionProviderSwipeDelete.openSwipe(
                            subscriptionProvider.id,
                          );
                          deleteAction.onClick(subscriptionProvider);
                        }
                      : undefined
                  }
                  {...subscriptionProvider}
                />
              );
            }}
          />
          <IconButton
            type="button"
            icon={faWandMagicSparkles}
            variant="submit"
            color="primary"
            disabled={isLoading || !subscriptionProvidersClient}
            onClick={() => prefabSubscriptionProviders.openDialog()}
            aria-label={t("_pages:prefabs.trySuggestions")}
            className="mobile-fab"
          />

          <AddSubscriptionProviderDialog {...addSubscriptionProvider} />
          <EditSubscriptionProviderDialog {...editSubscriptionProvider} />
          <ConfirmationDialog
            {...deleteSubscriptionProvider}
            handleClose={subscriptionProviderSwipeDelete.handleDialogClose}
          />
          <ConfirmationDialog {...deleteSeller.confirmDialog} />
          <ConfirmationDialog {...restoreSubscriptionProvider} />
          <ImportDialog {...importSubscriptionProviders} />
          <AddPrefabSubscriptionProvidersDialog
            {...prefabSubscriptionProviders}
          />
        </>
      ) : (
        <QueryError error={error} />
      )}
    </Page>
  );
}
