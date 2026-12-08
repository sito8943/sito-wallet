import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

// @sito/dashboard-app
import {
  useDeleteDialog,
  ConfirmationDialog,
  Button,
  Empty,
  classNames,
} from "@sito/dashboard-app";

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
} from "../components/Cards";
import { AddDashboardCardDialog } from "../components";
import { resolveCardConfig } from "../components/Cards/utils";
import type { CardConfigOverrideType } from "../components/Cards/types";
import type { TypeResumeBatchCardResultType } from "../components/Cards/TypeResume/types";
import {
  parseFormConfig,
  toTypeResumeBatchRequestItem,
} from "../components/Cards/TypeResume/utils";

// styles
import "./styles.css";

// hooks
import {
  DashboardsQueryKeys,
  useDashboardsList,
  useTransactionTypeResumeBatch,
} from "hooks";
import { useAddDashboardCard, useDefaultDashboard } from "../hooks";

// lib
import { DashboardCardType } from "lib";

// providers
import { useFeatureFlags, useManager } from "providers";
import { isDashboardCardEnabled } from "../utils";
import { useDashboardReorder } from "./useDashboardReorder";
import { sortDashboardItems } from "./utils";

export const Dashboard = () => {
  const { t } = useTranslation();
  const { data, isLoading, error } = useDashboardsList({});
  const isEmpty = !isLoading && !error && !!data && data.items.length === 0;
  const defaultDashboard = useDefaultDashboard({ isEmpty });

  const manager = useManager();
  const { isFeatureEnabled } = useFeatureFlags();
  const subscriptionsEnabled = isFeatureEnabled("subscriptionsEnabled");
  const goalsEnabled = isFeatureEnabled("goalsEnabled");
  // With transactions on, Home's bottom-nav "Add" belongs to QuickTransaction.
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
  const typeResumeBatch = useTransactionTypeResumeBatch(typeResumeBatchItems);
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
      });
    });

    return batchResults;
  }, [
    typeResumeBatch.isLoading,
    typeResumeBatchItems,
    typeResumeBatchItemsByCardId,
  ]);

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
      {isEmpty && (
        <div className="dashboard-empty">
          <Empty message={t("_pages:home.dashboard.empty.message")} />
          <Button
            type="button"
            variant="outlined"
            disabled={defaultDashboard.isApplying}
            onClick={() => void defaultDashboard.applyDefault()}
          >
            {t("_pages:home.dashboard.empty.useDefault")}
          </Button>
        </div>
      )}
      <ul
        className={classNames(
          "dashboard",
          !hasCards && "empty",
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

      {!transactionsEnabled && (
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
