import { useCallback, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";

// icons
import {
  faCoins,
  faFileInvoice,
  faList,
  faPlus,
} from "@fortawesome/free-solid-svg-icons";

// @sito/dashboard-app
import { IconButton, SortOrder, useDialog } from "@sito/dashboard-app";

// hooks
import { useSubscriptionsRenewalsForecast } from "hooks";
import { SubscriptionsQueryKeys } from "hooks";
import { useCurrenciesCommon } from "hooks/queries/useCurrenciesCommon";
import { useRenewalsDialog } from "./useRenewalsDialog";

// lib
import type { SubscriptionDto } from "lib";
import {
  AppRoutes,
  defaultSubscriptionsListFilters,
  normalizeListFilters,
} from "lib";

// components
import {
  AddSubscriptionBillingLogDialog,
  SubscriptionSpendDialog,
  useSubscriptionSpendDialog,
} from "views/Subscriptions/components";
import { useAddSubscriptionBillingLogDialog } from "views/Subscriptions/hooks";
import { toSubscriptionStatus } from "views/Subscriptions/utils";
import { Money } from "components";
import { ConfigFormDialog } from "./ConfigFormDialog";
import { ActiveFilters } from "./ActiveFilters";
import { RenewalsDialog } from "./RenewalsDialog";
import { SelectSubscriptionDialog } from "./SelectSubscriptionDialog";
import { DashboardCard } from "../DashboardCard";
import { resolveCardConfig } from "../utils";

// styles
import "../styles.css";

// types
import type {
  SubscriptionForecastPropsType,
  SelectSubscriptionDialogPropsType,
} from "./types";
import type { CardConfigOverrideType } from "../types";

// utils
import {
  formToDto,
  getActiveFiltersCount,
  parseFormConfig,
  resolveCurrency,
  resolveTimezone,
} from "./utils";
import { useManager } from "providers";

export const SubscriptionForecastCard = (
  props: SubscriptionForecastPropsType,
) => {
  const { title, config, id, user, onDelete, dragHandleProps } = props;
  const { t } = useTranslation();
  const navigate = useNavigate();
  const manager = useManager();
  const subscriptionsClient =
    "Subscriptions" in manager ? manager.Subscriptions : null;
  const [configOverride, setConfigOverride] =
    useState<CardConfigOverrideType | null>(null);
  const effectiveConfig = resolveCardConfig(config, configOverride);

  const formConfig = useMemo(
    () => parseFormConfig(effectiveConfig),
    [effectiveConfig],
  );
  const timezone = useMemo(() => resolveTimezone(), []);

  const { data, isLoading } = useSubscriptionsRenewalsForecast({
    range: formConfig.range,
    timezone,
  });

  const { data: currencies } = useCurrenciesCommon();

  const totals = data?.totals ?? [];
  const count = data?.count ?? 0;
  const renewals = data?.renewals ?? [];

  const renewalsDialog = useRenewalsDialog();
  const spendDialog = useSubscriptionSpendDialog();
  const selectSubscriptionDialog = useDialog();
  const addBillingLog = useAddSubscriptionBillingLogDialog();

  const subscriptionsPickerQuery = useQuery({
    queryKey: [
      ...SubscriptionsQueryKeys.all().queryKey,
      "forecast-card-picker",
    ],
    enabled: selectSubscriptionDialog.open && !!subscriptionsClient,
    queryFn: async () => {
      if (!subscriptionsClient) {
        throw new Error("subscriptions.featureDisabled");
      }

      return subscriptionsClient.get(
        {
          pageSize: 200,
          sortingBy: "name",
          sortingOrder: SortOrder.ASC,
        },
        normalizeListFilters(defaultSubscriptionsListFilters),
      );
    },
  });

  const selectableSubscriptions = useMemo<SubscriptionDto[]>(
    () =>
      (subscriptionsPickerQuery.data?.items ?? []).filter(
        (subscription) =>
          toSubscriptionStatus(subscription.status) !== "CANCELED",
      ),
    [subscriptionsPickerQuery.data?.items],
  );

  const subscriptionPickerErrorMessage = useMemo(() => {
    if (!subscriptionsPickerQuery.error) return null;
    return subscriptionsPickerQuery.error instanceof Error
      ? subscriptionsPickerQuery.error.message
      : t("_accessibility:errors.500");
  }, [subscriptionsPickerQuery.error, t]);

  const handleOpenAddSubscription = useCallback(() => {
    selectSubscriptionDialog.handleClose();
    navigate(AppRoutes.subscriptionNew);
  }, [navigate, selectSubscriptionDialog]);

  const handleSelectSubscription: SelectSubscriptionDialogPropsType["onSelect"] =
    useCallback(
      (subscription) => {
        selectSubscriptionDialog.handleClose();
        addBillingLog.openDialogForSubscription(subscription);
      },
      [addBillingLog, selectSubscriptionDialog],
    );

  const handleRegisterRenewalPayment = useCallback(
    (subscriptionId: number) => {
      renewalsDialog.closeDialog();
      void addBillingLog.openDialogBySubscriptionId(subscriptionId);
    },
    [addBillingLog, renewalsDialog],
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
        headerActions={
          <IconButton
            disabled={!subscriptionsClient}
            onClick={() => spendDialog.openDialog(formConfig.range)}
            icon={faCoins}
            data-tooltip-id="tooltip"
            data-tooltip-content={t("_pages:subscriptions.spend.action")}
            aria-label={t("_pages:subscriptions.spend.action")}
          />
        }
        isBusy={isLoading}
        loadingOverlay={isLoading}
        parseFormConfig={parseFormConfig}
        formToDto={formToDto}
        onConfigSaved={(savedConfig) =>
          setConfigOverride({ baseConfig: config, savedConfig })
        }
        ConfigFormDialog={ConfigFormDialog}
        shouldShowActiveFiltersBadge={(cardConfig) =>
          !!cardConfig.showFiltersAsBadge
        }
        getActiveFiltersCount={getActiveFiltersCount}
        renderActiveFilters={({ formConfig: cardConfig }) => (
          <ActiveFilters
            range={cardConfig.range}
            from={data?.from}
            to={data?.to}
          />
        )}
      >
        {() => (
          <div className="subscription-forecast-content">
            <p className="subscription-forecast-count poppins">
              {t("_pages:home.dashboard.subscriptionForecast.count", {
                count,
              })}
            </p>
            <div className="subscription-forecast-summary">
              <div className="subscription-forecast-totals">
                {totals.length === 0 ? (
                  <p className="subscription-forecast-total poppins">
                    {isLoading ? "…" : "0"}
                  </p>
                ) : (
                  totals.map((total, index) => {
                    const currency = resolveCurrency(
                      currencies,
                      total.currency,
                    );
                    return (
                      <p
                        key={`${total.currency ?? "none"}-${index}`}
                        className="subscription-forecast-total poppins"
                      >
                        <Money amount={total.amount} currency={currency} />
                      </p>
                    );
                  })
                )}
              </div>
              <div className="subscription-forecast-actions">
                <IconButton
                  disabled={!subscriptionsClient}
                  onClick={handleOpenAddSubscription}
                  icon={faPlus}
                  data-tooltip-id="tooltip"
                  data-tooltip-content={t("_pages:subscriptions.add")}
                  aria-label={t("_pages:subscriptions.add")}
                />
                <IconButton
                  disabled={!subscriptionsClient}
                  onClick={selectSubscriptionDialog.handleOpen}
                  icon={faFileInvoice}
                  data-tooltip-id="tooltip"
                  data-tooltip-content={t(
                    "_pages:subscriptions.actions.billingLog.text",
                  )}
                  aria-label={t("_pages:subscriptions.actions.billingLog.text")}
                />
                <IconButton
                  disabled={isLoading || renewals.length === 0}
                  onClick={renewalsDialog.openDialog}
                  icon={faList}
                  data-tooltip-id="tooltip"
                  data-tooltip-content={t(
                    "_pages:home.dashboard.subscriptionForecast.details.title",
                  )}
                  aria-label={t(
                    "_pages:home.dashboard.subscriptionForecast.details.title",
                  )}
                />
              </div>
            </div>
          </div>
        )}
      </DashboardCard>
      <SubscriptionSpendDialog
        open={spendDialog.open}
        closeDialog={spendDialog.closeDialog}
        period={spendDialog.period}
        onPeriodChange={spendDialog.onPeriodChange}
      />
      <RenewalsDialog
        {...renewalsDialog}
        renewals={renewals}
        onRegisterPayment={handleRegisterRenewalPayment}
        registeringSubscriptionId={addBillingLog.resolvingSubscriptionId}
      />
      <SelectSubscriptionDialog
        open={selectSubscriptionDialog.open}
        handleClose={selectSubscriptionDialog.handleClose}
        subscriptions={selectableSubscriptions}
        isLoading={subscriptionsPickerQuery.isLoading}
        errorMessage={subscriptionPickerErrorMessage}
        onSelect={handleSelectSubscription}
        onAddSubscription={handleOpenAddSubscription}
      />
      <AddSubscriptionBillingLogDialog {...addBillingLog} mobileFullScreen />
    </>
  );
};
