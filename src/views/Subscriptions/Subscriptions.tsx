import { useCallback, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";

// @sito/dashboard-app
import {
  ConfirmationDialog,
  ImportDialog,
  Page,
  PrettyGrid,
  useDeleteDialog,
  useExportActionMutate,
  useImportDialog,
  useNotification,
  useRestoreDialog,
} from "@sito/dashboard-app";
// @sito/dashboard
import { useTranslation } from "@sito/dashboard";

// icons
import { faCoins } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

// hooks
import {
  SubscriptionsQueryKeys,
  useInfiniteSubscriptionsList,
  useListSearch,
  useMobileMultiSelection,
  useMobileNavbar,
  useSwipeDeleteState,
} from "hooks";
import { useAddSubscriptionBillingLogDialog } from "./hooks";

// components
import {
  EmptyList,
  LocalSearchInput,
  LocalSearchNoResults,
  MobileSelectionBar,
  QueryError,
} from "components";
import {
  AddSubscriptionBillingLogDialog,
  SubscriptionCard,
  SubscriptionSpendDialog,
  useSubscriptionSpendDialog,
} from "./components";

// providers
import { useManager, useRegisterBottomNavAction } from "providers";

// lib
import type { ImportPreviewSubscriptionDto, SubscriptionDto } from "lib";
import { getDeleteAction } from "../../components/Card/utils";
import {
  AppRoutes,
  Tables,
  defaultSubscriptionsListFilters,
  getSubscriptionEditRoute,
  isFeatureDisabledBusinessError,
  normalizeListFilters,
} from "lib";

// styles
import "./styles.css";

export function Subscriptions() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showErrorNotification } = useNotification();

  const manager = useManager();
  const subscriptionsClient =
    "Subscriptions" in manager ? manager.Subscriptions : null;

  const search = useListSearch();
  const searchFilters = useMemo(
    () =>
      search.query
        ? { ...defaultSubscriptionsListFilters, name: search.query }
        : defaultSubscriptionsListFilters,
    [search.query],
  );

  const {
    data,
    isLoading,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useInfiniteSubscriptionsList({ filters: searchFilters });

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

  const deleteSubscription = useDeleteDialog({
    mutationFn: async (ids) => {
      if (!subscriptionsClient)
        throw new Error("subscriptions.featureDisabled");
      return await subscriptionsClient.softDelete(ids);
    },
    ...SubscriptionsQueryKeys.all(),
  });
  const subscriptionSwipeDelete = useSwipeDeleteState(
    deleteSubscription.handleClose,
  );

  const restoreSubscription = useRestoreDialog({
    mutationFn: async (ids) => {
      if (!subscriptionsClient)
        throw new Error("subscriptions.featureDisabled");
      return await subscriptionsClient.restore(ids);
    },
    ...SubscriptionsQueryKeys.all(),
  });

  const addBillingLog = useAddSubscriptionBillingLogDialog();
  const spendDialog = useSubscriptionSpendDialog();

  const exportSubscriptions = useExportActionMutate({
    entity: Tables.Subscriptions,
    mutationFn: async () => {
      if (!subscriptionsClient)
        throw new Error("subscriptions.featureDisabled");

      return await subscriptionsClient.export(
        normalizeListFilters(defaultSubscriptionsListFilters),
      );
    },
  });

  const importSubscriptions = useImportDialog<
    SubscriptionDto,
    ImportPreviewSubscriptionDto
  >({
    entity: Tables.Subscriptions,
    fileProcessor: async (file, options) => {
      if (!subscriptionsClient)
        throw new Error("subscriptions.featureDisabled");

      return await subscriptionsClient.processImport(file, options?.override);
    },
    mutationFn: async (dto) => {
      if (!subscriptionsClient)
        throw new Error("subscriptions.featureDisabled");

      return await subscriptionsClient.import(dto);
    },
    ...SubscriptionsQueryKeys.all(),
  });

  const getActions = useCallback(
    (record: SubscriptionDto) => [
      addBillingLog.action(record),
      deleteSubscription.action(record),
      // restore defaults to multiple:false in the lib; enable batch restore
      { ...restoreSubscription.action(record), multiple: true },
    ],
    [addBillingLog, deleteSubscription, restoreSubscription],
  );

  const mobileSelection = useMobileMultiSelection<SubscriptionDto>({
    items,
    getActions,
    onInteraction: subscriptionSwipeDelete.resetSwipe,
  });

  // The page FAB (`addOptions`) holds a single action, so the spending
  // forecast lives in the page toolbar (header on desktop, navbar menu on mobile).
  const pageToolbar = useMemo(
    () =>
      subscriptionsClient
        ? [
            {
              id: "subscription-spend",
              tooltip: t("_pages:subscriptions.spend.action"),
              icon: <FontAwesomeIcon icon={faCoins} />,
              onClick: () => spendDialog.openDialog(),
              sticky: true,
            },
            exportSubscriptions.action(),
            importSubscriptions.action(),
          ]
        : [],
    [
      exportSubscriptions,
      importSubscriptions,
      spendDialog,
      subscriptionsClient,
      t,
    ],
  );

  useMobileNavbar(t("_pages:subscriptions.title"), pageToolbar);

  const openAddSubscriptionRef = useRef(() =>
    navigate(AppRoutes.subscriptionNew),
  );
  useEffect(() => {
    openAddSubscriptionRef.current = () => navigate(AppRoutes.subscriptionNew);
  }, [navigate]);

  useRegisterBottomNavAction(
    useCallback(() => {
      if (!subscriptionsClient) return;
      openAddSubscriptionRef.current();
    }, [subscriptionsClient]),
  );

  return (
    <Page
      showBackButton
      title={t("_pages:subscriptions.title")}
      isLoading={isLoading}
      actions={pageToolbar}
      addOptions={{
        onClick: () => navigate(AppRoutes.subscriptionNew),
        disabled: isLoading || !subscriptionsClient,
        tooltip: t("_pages:subscriptions.add"),
      }}
      queryKey={SubscriptionsQueryKeys.all().queryKey}
    >
      {!error ? (
        <>
          <MobileSelectionBar
            className="subscription-selection-bar"
            count={mobileSelection.selectedCount}
            multiActions={mobileSelection.multiActions}
            onActionClick={mobileSelection.onMultiActionClick}
            onCancel={mobileSelection.clearSelection}
          />
          <LocalSearchInput
            value={search.value}
            onChange={search.setValue}
            placeholder={t("_pages:subscriptions.search")}
          />
          <PrettyGrid
            data={items}
            className="full-grid subscriptions-grid"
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
                  title={t("_pages:subscriptions.emptyTitle")}
                  text={t("_pages:subscriptions.empty")}
                  actionLabel={t("_pages:subscriptions.add")}
                  disabled={isLoading || !subscriptionsClient}
                  onAction={() => navigate(AppRoutes.subscriptionNew)}
                />
              )
            }
            renderComponent={(subscription) => {
              const actions = getActions(subscription);
              const deleteAction = getDeleteAction(actions);

              return (
                <SubscriptionCard
                  actions={actions}
                  onClick={(id: number) =>
                    navigate(getSubscriptionEditRoute(id))
                  }
                  selectionMode={mobileSelection.selectionMode}
                  selected={mobileSelection.isSelected(subscription.id)}
                  onSelect={mobileSelection.onToggleRowSelection}
                  onLongPress={mobileSelection.onLongPressRow}
                  swipeDeleteOpen={
                    !mobileSelection.selectionMode &&
                    subscriptionSwipeDelete.swipedId === subscription.id
                  }
                  onSwipeDelete={
                    deleteAction
                      ? () => {
                          subscriptionSwipeDelete.openSwipe(subscription.id);
                          deleteAction.onClick(subscription);
                        }
                      : undefined
                  }
                  {...subscription}
                />
              );
            }}
          />

          <AddSubscriptionBillingLogDialog {...addBillingLog} />
          <ConfirmationDialog
            {...deleteSubscription}
            handleClose={subscriptionSwipeDelete.handleDialogClose}
          />
          <ConfirmationDialog {...restoreSubscription} />
          <ImportDialog {...importSubscriptions} />
          <SubscriptionSpendDialog
            open={spendDialog.open}
            closeDialog={spendDialog.closeDialog}
            period={spendDialog.period}
            onPeriodChange={spendDialog.onPeriodChange}
          />
        </>
      ) : (
        <QueryError error={error} />
      )}
    </Page>
  );
}
