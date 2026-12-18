import { useMemo, useState } from "react";
import {
  faCalculator,
  faPlus,
  faListUl,
  faChartPie,
} from "@fortawesome/free-solid-svg-icons";
import { useTranslation } from "react-i18next";

import { IconButton, useDialog } from "@sito/dashboard-app";

// hooks
import { useAccountById, useTransactionTypeResume } from "hooks";
import { useAccountsCommon } from "../../../../../hooks/queries/useAccountsCommon";
import { useTransactionCategoriesCommon } from "../../../../../hooks/queries/useTransactionCategoriesCommon";
import { useAddTransaction } from "../../../../Transactions/hooks";

// utils
import {
  buildTypeResumePrediction,
  formToDto,
  CONFIG_KEYS,
  getActiveFiltersCount,
  getCurrentPeriodLabelKey,
  getOppositeTransactionType,
  getPreviousPeriodLabelKey,
  getComparisonTotal,
  getSelectedAccountIds,
  getTypeResumeDifference,
  isCompareToDate,
  normalizeExcludedCategoryIds,
  parseFormConfig,
  toTypeResumeFilterConfig,
  resolveSelectedAccounts,
} from "./utils";

// components
import { ActiveFilters } from "./ActiveFilters";
import { AddTransactionDialog } from "../../../../Transactions/components";
import { QueryError } from "components";
import { ConfigFormDialog } from "./ConfigFormDialog";
import { DashboardCard } from "../DashboardCard";
import { RecentTransactionsDialog } from "views/Transactions";
import { TypeResumeRow } from "./TypeResumeRow";
import { TypeResumeCategoriesDialog } from "./TypeResumeCategoriesDialog";
import { TypeResumePredictionDialog } from "./TypeResumePredictionDialog";
import { TypeResumeCalculatorDialog, getCalculatorPrefill } from "./Calculator";

// constants
import { PREDICTION_STATUS_COLOR, PREDICTION_STATUS_ICON } from "./constants";
import { resolveCardConfig } from "../utils";

// styles
import "./styles.css";

// types
import type {
  TransactionTypePropsType,
  FilterTypeResumeConfigType,
} from "./types";
import { useTypeResumeDialog } from "./useTypeResumeDialog";
import type { CardConfigOverrideType } from "../types";
import type { FilterTransactionDto } from "lib";

export const TransactionTypeResume = (props: TransactionTypePropsType) => {
  const {
    title,
    config,
    id,
    user,
    onDelete,
    dragHandleProps,
    batchResult,
    onTypeResumeConfigSaved,
  } = props;
  const { t } = useTranslation();
  const typeResumeDialog = useTypeResumeDialog();
  const predictionDialog = useTypeResumeDialog();
  const calculatorDialog = useTypeResumeDialog();
  const recentTransactionsDialog = useDialog();
  const [configOverride, setConfigOverride] =
    useState<CardConfigOverrideType | null>(null);
  const effectiveConfig = useMemo(
    () => resolveCardConfig(config, configOverride),
    [config, configOverride],
  );

  const resolvedFormConfig = useMemo(
    () => parseFormConfig(effectiveConfig),
    [effectiveConfig],
  );

  const filterConfig = useMemo<FilterTypeResumeConfigType>(
    () => toTypeResumeFilterConfig(resolvedFormConfig),
    [resolvedFormConfig],
  );
  const oppositeType = useMemo(
    () => getOppositeTransactionType(resolvedFormConfig.type),
    [resolvedFormConfig.type],
  );
  const oppositeExcludedCategoryIds = useMemo(
    () =>
      normalizeExcludedCategoryIds(
        resolvedFormConfig.oppositeExcludedCategoryIds,
      ),
    [resolvedFormConfig.oppositeExcludedCategoryIds],
  );

  const isBatchResultEnabled = !!batchResult;
  const typeResume = useTransactionTypeResume({
    ...filterConfig,
    enabled: !isBatchResultEnabled,
  });
  const oppositeTypeResume = useTransactionTypeResume({
    ...filterConfig,
    type: oppositeType,
    ...(oppositeExcludedCategoryIds.length
      ? { excludedCategoryIds: oppositeExcludedCategoryIds }
      : {}),
    enabled: !isBatchResultEnabled && resolvedFormConfig.showOppositeType,
  });
  const transactionCategories = useTransactionCategoriesCommon();
  const accountsCommon = useAccountsCommon();

  const data = batchResult?.primary ?? typeResume.data;
  const isLoading = batchResult?.isLoading ?? typeResume.isLoading;
  const loadError = batchResult ? batchResult.error : typeResume.error;
  const retryLoad = batchResult?.onRetry ?? (() => void typeResume.refetch());
  const categories = data?.categories ?? [];
  const comparison = resolvedFormConfig.compare ? data?.comparison : undefined;
  const previousPeriod = useMemo(
    () =>
      comparison
        ? {
            categories: comparison.categories ?? [],
            total: comparison.total,
            startDate: comparison.startDate,
            endDate: comparison.endDate,
          }
        : undefined,
    [comparison],
  );
  const startDate = data?.startDate;
  const endDate = data?.endDate;
  const hasRecentTransactionsRange = !!startDate && !!endDate;
  // One account keeps the plain accountId filter; several use repeated account==
  const multipleAccountIds =
    (filterConfig.accountIds?.length ?? 0) > 1
      ? filterConfig.accountIds
      : undefined;
  const recentTransactionsFilters = useMemo<FilterTransactionDto>(
    () => ({
      ...(multipleAccountIds
        ? { account: multipleAccountIds }
        : filterConfig.accountId
          ? { accountId: filterConfig.accountId }
          : {}),
      type: filterConfig.type,
      ...(startDate && endDate
        ? {
            date: {
              start: startDate,
              end: endDate,
            },
          }
        : {}),
      softDeleteScope: "ACTIVE",
    }),
    [
      endDate,
      filterConfig.accountId,
      filterConfig.type,
      multipleAccountIds,
      startDate,
    ],
  );
  const selectedAccount =
    (multipleAccountIds ? undefined : data?.account) ??
    resolveSelectedAccounts(resolvedFormConfig, accountsCommon.data)[0] ??
    data?.account ??
    null;
  const currencyName = selectedAccount?.currency?.name;
  const currencySymbol = selectedAccount?.currency?.symbol;
  const excludedCategories = useMemo(() => {
    const excludedIds = new Set(resolvedFormConfig.excludedCategoryIds);

    return (transactionCategories.data ?? [])
      .filter(
        (category) =>
          excludedIds.has(category.id) &&
          Number(category.type) === Number(resolvedFormConfig.type),
      )
      .map((category) => ({
        ...category,
        name: category.auto
          ? t("_entities:transactionCategory.name.init")
          : category.name,
      }));
  }, [
    resolvedFormConfig.excludedCategoryIds,
    resolvedFormConfig.type,
    t,
    transactionCategories.data,
  ]);
  const oppositeExcludedCategories = useMemo(() => {
    const excludedIds = new Set(resolvedFormConfig.oppositeExcludedCategoryIds);

    return (transactionCategories.data ?? [])
      .filter(
        (category) =>
          excludedIds.has(category.id) &&
          Number(category.type) === Number(oppositeType),
      )
      .map((category) => ({
        ...category,
        name: category.auto
          ? t("_entities:transactionCategory.name.init")
          : category.name,
      }));
  }, [
    oppositeType,
    resolvedFormConfig.oppositeExcludedCategoryIds,
    t,
    transactionCategories.data,
  ]);
  const addTransaction = useAddTransaction({
    account: selectedAccount,
  });
  const oppositeTotal =
    batchResult?.opposite?.total ?? oppositeTypeResume.data?.total ?? 0;
  const compareToDate = isCompareToDate(resolvedFormConfig);
  const primaryPreviousTotal = getComparisonTotal(
    (batchResult?.primary ?? typeResume.data)?.comparison,
    compareToDate,
  );
  const oppositePreviousTotal = getComparisonTotal(
    (batchResult?.opposite ?? oppositeTypeResume.data)?.comparison,
    compareToDate,
  );
  const isOppositeLoading =
    resolvedFormConfig.showOppositeType &&
    (batchResult?.isLoading ?? oppositeTypeResume.isLoading);
  const oppositeResume = resolvedFormConfig.showOppositeType
    ? (batchResult?.opposite ?? oppositeTypeResume.data)
    : undefined;
  const prediction = useMemo(
    () => buildTypeResumePrediction(resolvedFormConfig, data, oppositeResume),
    [data, oppositeResume, resolvedFormConfig],
  );
  // Start balance follows one account; with several selected it starts empty
  const selectedAccountIds = getSelectedAccountIds(resolvedFormConfig);
  const calculatorAccountId =
    selectedAccountIds.length === 1 ? selectedAccountIds[0] : undefined;
  // Only fetched while the calculator is open (start balance)
  const calculatorAccount = useAccountById({
    id: calculatorDialog.open ? calculatorAccountId : undefined,
  });
  const calculatorPrefill = useMemo(
    () =>
      getCalculatorPrefill({
        time: resolvedFormConfig.time,
        primaryType: resolvedFormConfig.type,
        primary: data,
        opposite: oppositeResume,
        balance: calculatorAccount.data?.balance,
        incomeName: t(
          "_pages:home.dashboard.transactionTypeResume.calculator.prefill.income",
        ),
        expenseName: t(
          "_pages:home.dashboard.transactionTypeResume.calculator.prefill.expense",
        ),
      }),
    [
      calculatorAccount.data?.balance,
      data,
      oppositeResume,
      resolvedFormConfig.time,
      resolvedFormConfig.type,
      t,
    ],
  );

  return (
    <>
      <DashboardCard
        id={id}
        userId={user?.id ?? 0}
        title={title}
        config={effectiveConfig}
        onDelete={onDelete}
        dragHandleProps={dragHandleProps}
        isBusy={isLoading}
        loadingOverlay={isLoading}
        parseFormConfig={parseFormConfig}
        formToDto={formToDto}
        configKeys={CONFIG_KEYS}
        onConfigSaved={(savedConfig) => {
          setConfigOverride({ baseConfig: config, savedConfig });
          onTypeResumeConfigSaved?.(id, config, savedConfig);
        }}
        ConfigFormDialog={ConfigFormDialog}
        shouldShowActiveFiltersBadge={(formConfig) =>
          !!formConfig.showFiltersAsBadge
        }
        getActiveFiltersCount={getActiveFiltersCount}
        renderActiveFilters={({ formConfig, onSubmit }) => (
          <ActiveFilters
            accounts={resolveSelectedAccounts(formConfig, accountsCommon.data)}
            type={formConfig.type}
            time={formConfig.time}
            excludedCategories={excludedCategories}
            oppositeExcludedCategories={oppositeExcludedCategories}
            showOppositeType={!!formConfig.showOppositeType}
            clearAccount={() =>
              onSubmit({
                ...formConfig,
                account: undefined,
                accounts: [],
                accountIds: [],
              })
            }
            clearExcludedCategories={() =>
              onSubmit({
                ...formConfig,
                excludedCategories: [],
                excludedCategoryIds: [],
              })
            }
            clearOppositeExcludedCategories={() =>
              onSubmit({
                ...formConfig,
                oppositeExcludedCategories: [],
                oppositeExcludedCategoryIds: [],
              })
            }
          />
        )}
      >
        {({ formConfig }) =>
          loadError && !data ? (
            <QueryError error={loadError} compact onRetry={retryLoad} />
          ) : (
            <div className="type-resume-content">
              <div className="type-resume-summary">
                {formConfig.compare ? (
                  <div className="type-resume-compare">
                    <span className="type-resume-compare-header">
                      {t(
                        getPreviousPeriodLabelKey(
                          formConfig.time,
                          isCompareToDate(formConfig),
                        ),
                      )}
                    </span>
                    <span className="type-resume-compare-header">
                      {t(getCurrentPeriodLabelKey(formConfig.time))}
                    </span>
                    <span aria-hidden="true" />
                    {formConfig.showOppositeType && (
                      <TypeResumeRow
                        type={oppositeType}
                        amount={oppositeTotal}
                        previousAmount={oppositePreviousTotal}
                        isLoading={isOppositeLoading}
                        currencyName={
                          currencyName ?? formConfig.account?.currency?.name
                        }
                        currencySymbol={
                          currencySymbol ?? formConfig.account?.currency?.symbol
                        }
                        compare
                      />
                    )}
                    <TypeResumeRow
                      type={formConfig.type}
                      amount={data?.total ?? 0}
                      previousAmount={primaryPreviousTotal}
                      isLoading={isLoading}
                      currencyName={
                        currencyName ?? formConfig.account?.currency?.name
                      }
                      currencySymbol={
                        currencySymbol ?? formConfig.account?.currency?.symbol
                      }
                      compare
                    />
                    {formConfig.showOppositeType &&
                      formConfig.showDifference && (
                        <TypeResumeRow
                          type={formConfig.type}
                          amount={getTypeResumeDifference(
                            formConfig.type,
                            data?.total ?? 0,
                            oppositeTotal,
                          )}
                          previousAmount={getTypeResumeDifference(
                            formConfig.type,
                            primaryPreviousTotal,
                            oppositePreviousTotal,
                          )}
                          isLoading={isLoading || isOppositeLoading}
                          currencyName={
                            currencyName ?? formConfig.account?.currency?.name
                          }
                          currencySymbol={
                            currencySymbol ??
                            formConfig.account?.currency?.symbol
                          }
                          compare
                          difference
                        />
                      )}
                  </div>
                ) : (
                  <div className="type-resume-totals">
                    {formConfig.showOppositeType && (
                      <TypeResumeRow
                        type={oppositeType}
                        amount={oppositeTotal}
                        isLoading={isOppositeLoading}
                        currencyName={
                          currencyName ?? formConfig.account?.currency?.name
                        }
                        currencySymbol={
                          currencySymbol ?? formConfig.account?.currency?.symbol
                        }
                        compact
                      />
                    )}
                    <TypeResumeRow
                      type={formConfig.type}
                      amount={data?.total ?? 0}
                      isLoading={isLoading}
                      currencyName={
                        currencyName ?? formConfig.account?.currency?.name
                      }
                      currencySymbol={
                        currencySymbol ?? formConfig.account?.currency?.symbol
                      }
                    />
                    {formConfig.showOppositeType &&
                      formConfig.showDifference && (
                        <TypeResumeRow
                          type={formConfig.type}
                          amount={getTypeResumeDifference(
                            formConfig.type,
                            data?.total ?? 0,
                            oppositeTotal,
                          )}
                          isLoading={isLoading || isOppositeLoading}
                          currencyName={
                            currencyName ?? formConfig.account?.currency?.name
                          }
                          currencySymbol={
                            currencySymbol ??
                            formConfig.account?.currency?.symbol
                          }
                          difference
                        />
                      )}
                  </div>
                )}
                <div className="type-resume-actions">
                  {prediction && (
                    <IconButton
                      disabled={isLoading || isOppositeLoading}
                      onClick={predictionDialog.openDialog}
                      icon={PREDICTION_STATUS_ICON[prediction.status]}
                      color={PREDICTION_STATUS_COLOR[prediction.status]}
                      data-tooltip-id="tooltip"
                      data-tooltip-content={t(
                        `_pages:home.dashboard.transactionTypeResume.prediction.status.${prediction.status}.title`,
                      )}
                      aria-label={t(
                        "_pages:home.dashboard.transactionTypeResume.prediction.title",
                      )}
                    />
                  )}
                  <IconButton
                    disabled={isLoading || isOppositeLoading}
                    onClick={calculatorDialog.openDialog}
                    icon={faCalculator}
                    data-tooltip-id="tooltip"
                    data-tooltip-content={t(
                      "_pages:home.dashboard.transactionTypeResume.calculator.title",
                    )}
                    aria-label={t(
                      "_pages:home.dashboard.transactionTypeResume.calculator.title",
                    )}
                  />
                  <IconButton
                    onClick={() => addTransaction.openDialog()}
                    icon={faPlus}
                    data-tooltip-id="tooltip"
                    data-tooltip-content={t("_pages:transactions.add")}
                    aria-label={t("_pages:transactions.add")}
                  />
                  <IconButton
                    disabled={isLoading || !hasRecentTransactionsRange}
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
                    disabled={
                      isLoading ||
                      (categories.length === 0 &&
                        (previousPeriod?.categories.length ?? 0) === 0)
                    }
                    onClick={() => typeResumeDialog.openDialog()}
                    icon={faChartPie}
                    data-tooltip-id="tooltip"
                    data-tooltip-content={t(
                      "_pages:home.dashboard.transactionTypeResume.details.title",
                    )}
                    aria-label={t(
                      "_pages:home.dashboard.transactionTypeResume.details.title",
                    )}
                  />
                </div>
              </div>
            </div>
          )
        }
      </DashboardCard>
      <TypeResumeCategoriesDialog
        {...typeResumeDialog}
        categories={categories}
        total={data?.total}
        accountId={
          multipleAccountIds
            ? undefined
            : (data?.account?.id ?? resolvedFormConfig.account?.id)
        }
        accountIds={multipleAccountIds}
        currencyName={currencyName}
        currencySymbol={currencySymbol}
        startDate={data?.startDate}
        endDate={data?.endDate}
        transactionType={data?.transactionType ?? resolvedFormConfig.type}
        excludedCategoryIds={resolvedFormConfig.excludedCategoryIds}
        time={resolvedFormConfig.time}
        previous={previousPeriod}
      />
      {prediction && (
        <TypeResumePredictionDialog
          {...predictionDialog}
          prediction={prediction}
          currencyName={
            currencyName ?? resolvedFormConfig.account?.currency?.name
          }
          currencySymbol={
            currencySymbol ?? resolvedFormConfig.account?.currency?.symbol
          }
        />
      )}
      {calculatorDialog.open && (
        <TypeResumeCalculatorDialog
          {...calculatorDialog}
          cardId={id}
          prefill={calculatorPrefill}
          hasAccount={!!calculatorAccountId}
          currencyName={
            currencyName ?? resolvedFormConfig.account?.currency?.name
          }
          currencySymbol={
            currencySymbol ?? resolvedFormConfig.account?.currency?.symbol
          }
        />
      )}
      <RecentTransactionsDialog
        open={recentTransactionsDialog.open}
        onClose={recentTransactionsDialog.handleClose}
        title={t("_pages:home.dashboard.recentTransactions.title")}
        filters={recentTransactionsFilters}
        excludedCategoryIds={resolvedFormConfig.excludedCategoryIds}
        enabled={hasRecentTransactionsRange}
      />
      <AddTransactionDialog {...addTransaction} />
    </>
  );
};
