import { useCallback, useEffect, useMemo, useState } from "react";

// @sito/dashboard-app
import { useDeleteDialog, ConfirmationDialog } from "@sito/dashboard-app";
// @sito/dashboard
import { classNames } from "@sito/dashboard";

// components
import { BottomNavAction, QueryError } from "components";
import {
  AddCard,
  TransactionTypeResume,
  CurrentBalanceCard,
  SubscriptionForecastCard,
  BalanceHistoryCard,
  LastTransactionsCard,
  CategoryAverageCard,
  SavingsProjectionCard,
  CardRewardsCard,
  GoalsCard,
  MonthSummaryCard,
  PlanVsActualCard,
  CategorySharesCard,
  MonthFlowCard,
} from "../components/Cards";
import { AddDashboardCardDialog } from "../components";
import { resolveCardConfig } from "../components/Cards/utils";
import type { CardConfigOverrideType } from "../components/Cards/types";
import type { TypeResumeBatchCardResultType } from "../components/Cards/TypeResume/types";
import {
  buildTypeResumePrediction,
  parseFormConfig,
  toTypeResumeBatchRequestItem,
} from "../components/Cards/TypeResume/utils";
import { QuickActions, useHomePrediction } from "./QuickActions";
import type { HomePredictionType } from "./QuickActions";

// styles
import "./styles.css";

// hooks
import {
  DashboardsQueryKeys,
  useDashboardsList,
  useTransactionTypeResumeBatch,
} from "hooks";
import { useAddDashboardCard } from "../hooks";

// lib
import { DashboardCardType } from "lib";

// providers
import { useFeatureFlags, useManager } from "providers";
import { isDashboardCardEnabled } from "../utils";
import { useDashboardReorder } from "./useDashboardReorder";
import { sortDashboardItems } from "./utils";

export const Dashboard = () => {
  const { data, isLoading, error } = useDashboardsList({});

  const manager = useManager();
  const { isFeatureEnabled } = useFeatureFlags();
  const subscriptionsEnabled = isFeatureEnabled("subscriptionsEnabled");
  const goalsEnabled = isFeatureEnabled("goalsEnabled");
  // With transactions on, Home's bottom-nav "Add" belongs to QuickActions.
  const transactionsEnabled = isFeatureEnabled("transactionsEnabled");

  const addDashboardCard = useAddDashboardCard();

  const deleteDashboardCard = useDeleteDialog({
    mutationFn: (dto) => manager.Dashboard.delete(dto),
    ...DashboardsQueryKeys.all(),
  });

  useEffect(() => {
    if (data && addDashboardCard.setValue)
      addDashboardCard.setValue("position", data.items.length);
  }, [addDashboardCard, data]);

  const visibleItems = useMemo(() => {
    if (!data) return [];
    return sortDashboardItems(data.items).filter((item) =>
      isDashboardCardEnabled(item.type, {
        subscriptionsEnabled,
        goalsEnabled,
      }),
    );
  }, [data, goalsEnabled, subscriptionsEnabled]);
  const [typeResumeConfigOverrides, setTypeResumeConfigOverrides] = useState<
    Record<number, CardConfigOverrideType>
  >({});
  const handleTypeResumeConfigSaved = useCallback(
    (
      cardId: number,
      baseConfig: string | null | undefined,
      savedConfig: string,
    ) => {
      setTypeResumeConfigOverrides((currentValue) => ({
        ...currentValue,
        [cardId]: { baseConfig, savedConfig },
      }));
    },
    [],
  );
  const typeResumeBatchItems = useMemo(
    () =>
      visibleItems
        .filter((item) => item.type === DashboardCardType.TypeResume)
        .map((item) => {
          const effectiveConfig = resolveCardConfig(
            item.config,
            typeResumeConfigOverrides[item.id] ?? null,
          );
          const formConfig = parseFormConfig(effectiveConfig);

          return toTypeResumeBatchRequestItem(item.id, formConfig);
        }),
    [typeResumeConfigOverrides, visibleItems],
  );
  const homePrediction = useHomePrediction(transactionsEnabled);
  // The prediction rides the cards' batch: its status costs no extra request
  const typeResumeBatchRequest = useMemo(
    () =>
      homePrediction.batchItem
        ? [...typeResumeBatchItems, homePrediction.batchItem]
        : typeResumeBatchItems,
    [homePrediction.batchItem, typeResumeBatchItems],
  );
  const typeResumeBatch = useTransactionTypeResumeBatch(typeResumeBatchRequest);
  const typeResumeBatchItemsByCardId = useMemo(
    () =>
      new Map(
        (typeResumeBatch.data?.items ?? []).map((item) => [item.cardId, item]),
      ),
    [typeResumeBatch.data?.items],
  );
  const typeResumeBatchResultsByCardId = useMemo(() => {
    const batchResults = new Map<number, TypeResumeBatchCardResultType>();

    typeResumeBatchItems.forEach((item) => {
      const responseItem = typeResumeBatchItemsByCardId.get(item.cardId);

      batchResults.set(item.cardId, {
        primary: responseItem?.primary,
        opposite: responseItem?.opposite,
        isLoading: typeResumeBatch.isLoading,
        error: typeResumeBatch.error,
        onRetry: () => void typeResumeBatch.refetch(),
      });
    });

    return batchResults;
  }, [
    typeResumeBatch.error,
    typeResumeBatch.refetch,
    typeResumeBatch.isLoading,
    typeResumeBatchItems,
    typeResumeBatchItemsByCardId,
  ]);

  const prediction = useMemo<HomePredictionType | null>(() => {
    const { config, batchItem } = homePrediction;
    if (!config || !batchItem) return null;
    const responseItem = typeResumeBatchItemsByCardId.get(batchItem.cardId);

    return {
      config,
      primary: responseItem?.primary,
      opposite: responseItem?.opposite,
      prediction: buildTypeResumePrediction(
        config,
        responseItem?.primary,
        responseItem?.opposite,
      ),
      isLoading: typeResumeBatch.isLoading,
    };
  }, [homePrediction, typeResumeBatch.isLoading, typeResumeBatchItemsByCardId]);

  const dashboardReorder = useDashboardReorder({
    items: visibleItems,
    allItems: data?.items,
  });

  const cards = useMemo(() => {
    return dashboardReorder.items.map((item) => {
      const dragHandleProps = dashboardReorder.getHandleProps(item.id);
      const listItemProps = dashboardReorder.getItemProps(item.id);

      switch (item.type) {
        case DashboardCardType.TypeResume:
          return (
            <li key={item.id} {...listItemProps}>
              <TransactionTypeResume
                onDelete={() => {
                  void deleteDashboardCard.onClick([item.id]);
                }}
                dragHandleProps={dragHandleProps}
                batchResult={typeResumeBatchResultsByCardId.get(item.id)}
                onTypeResumeConfigSaved={handleTypeResumeConfigSaved}
                key={item.id}
                {...item}
              />
            </li>
          );
        case DashboardCardType.WeeklySpent:
          return null;
        case DashboardCardType.CurrentBalance:
          return (
            <li key={item.id} {...listItemProps}>
              <CurrentBalanceCard
                onDelete={() => {
                  void deleteDashboardCard.onClick([item.id]);
                }}
                dragHandleProps={dragHandleProps}
                key={item.id}
                {...item}
              />
            </li>
          );
        case DashboardCardType.SubscriptionForecast:
          return (
            <li key={item.id} {...listItemProps}>
              <SubscriptionForecastCard
                onDelete={() => {
                  void deleteDashboardCard.onClick([item.id]);
                }}
                dragHandleProps={dragHandleProps}
                key={item.id}
                {...item}
              />
            </li>
          );
        case DashboardCardType.BalanceHistory:
          return (
            <li key={item.id} {...listItemProps}>
              <BalanceHistoryCard
                onDelete={() => {
                  void deleteDashboardCard.onClick([item.id]);
                }}
                dragHandleProps={dragHandleProps}
                key={item.id}
                {...item}
              />
            </li>
          );
        case DashboardCardType.CategoryAverage:
          return (
            <li key={item.id} {...listItemProps}>
              <CategoryAverageCard
                onDelete={() => {
                  void deleteDashboardCard.onClick([item.id]);
                }}
                dragHandleProps={dragHandleProps}
                key={item.id}
                {...item}
              />
            </li>
          );
        case DashboardCardType.SavingsProjection:
          return (
            <li key={item.id} {...listItemProps}>
              <SavingsProjectionCard
                onDelete={() => {
                  void deleteDashboardCard.onClick([item.id]);
                }}
                dragHandleProps={dragHandleProps}
                key={item.id}
                {...item}
              />
            </li>
          );
        case DashboardCardType.CardRewards:
          return (
            <li key={item.id} {...listItemProps}>
              <CardRewardsCard
                onDelete={() => {
                  void deleteDashboardCard.onClick([item.id]);
                }}
                dragHandleProps={dragHandleProps}
                key={item.id}
                {...item}
              />
            </li>
          );
        case DashboardCardType.Goals:
          return (
            <li key={item.id} {...listItemProps}>
              <GoalsCard
                onDelete={() => {
                  void deleteDashboardCard.onClick([item.id]);
                }}
                dragHandleProps={dragHandleProps}
                key={item.id}
                {...item}
              />
            </li>
          );
        case DashboardCardType.MonthSummary:
          return (
            <li key={item.id} {...listItemProps}>
              <MonthSummaryCard
                onDelete={() => {
                  void deleteDashboardCard.onClick([item.id]);
                }}
                dragHandleProps={dragHandleProps}
                key={item.id}
                {...item}
              />
            </li>
          );
        case DashboardCardType.PlanVsActual:
          return (
            <li key={item.id} {...listItemProps}>
              <PlanVsActualCard
                onDelete={() => {
                  void deleteDashboardCard.onClick([item.id]);
                }}
                dragHandleProps={dragHandleProps}
                key={item.id}
                {...item}
              />
            </li>
          );
        case DashboardCardType.CategoryShares:
          return (
            <li key={item.id} {...listItemProps}>
              <CategorySharesCard
                onDelete={() => {
                  void deleteDashboardCard.onClick([item.id]);
                }}
                dragHandleProps={dragHandleProps}
                key={item.id}
                {...item}
              />
            </li>
          );
        case DashboardCardType.MonthFlow:
          return (
            <li key={item.id} {...listItemProps}>
              <MonthFlowCard
                onDelete={() => {
                  void deleteDashboardCard.onClick([item.id]);
                }}
                dragHandleProps={dragHandleProps}
                key={item.id}
                {...item}
              />
            </li>
          );
        case DashboardCardType.LastTransactions:
          return (
            <li key={item.id} {...listItemProps}>
              <LastTransactionsCard
                onDelete={() => {
                  void deleteDashboardCard.onClick([item.id]);
                }}
                dragHandleProps={dragHandleProps}
                key={item.id}
                {...item}
              />
            </li>
          );
      }
    });
  }, [
    dashboardReorder,
    deleteDashboardCard,
    handleTypeResumeConfigSaved,
    typeResumeBatchResultsByCardId,
  ]);

  const { openDialog: openAddDashboardCard } = addDashboardCard;
  const openAddDashboardCardAction = useCallback(
    () => openAddDashboardCard(),
    [openAddDashboardCard],
  );

  const hasCards = (cards?.length ?? 0) > 0;

  return !error ? (
    <section id="dashboard" className="dashboard-section">
      <ul
        className={classNames(
          "dashboard",
          !hasCards && "dashboard--empty",
          dashboardReorder.isDragging && "dashboard--reordering",
        )}
      >
        {cards}
        <li className="dashboard-item dashboard-item--add">
          <AddCard
            disabled={isLoading || dashboardReorder.isReordering}
            onClick={() => addDashboardCard.openDialog()}
          />
        </li>
      </ul>

      {transactionsEnabled ? (
        <QuickActions prediction={prediction} />
      ) : (
        <BottomNavAction action={openAddDashboardCardAction} />
      )}

      {/* Dialogs */}
      <AddDashboardCardDialog {...addDashboardCard} />
      <ConfirmationDialog {...deleteDashboardCard} />
    </section>
  ) : (
    <QueryError error={error} />
  );
};
