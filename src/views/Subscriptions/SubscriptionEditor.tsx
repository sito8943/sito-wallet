import { useCallback, useEffect, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
  ConfirmationDialog,
  FormContainer,
  Page,
  useMutationForm,
  useNotification,
} from "@sito/dashboard-app";
import { Button } from "@sito/dashboard";

// components
import { QueryError } from "components";

import {
  SubscriptionsQueryKeys,
  useEscapeToLeave,
  useInvalidateCatalogs,
  useMobileNavbar,
  useMutationErrorHandler,
} from "hooks";
import { useManager } from "providers";

import type {
  CommonCurrencyDto,
  CommonPurchaseProviderDto,
  CommonSubscriptionProviderDto,
  SubscriptionDto,
} from "lib";
import { AppRoutes, FormMode, parseErrorMessage } from "lib";

import { AddCurrencyDialog } from "../Currencies/components";
import { useAddCurrency } from "../Currencies/hooks";
import { addEmptyCurrency } from "../Currencies/utils";
import { AddPurchaseProviderDialog } from "../PurchaseProviders/components";
import { useAddPurchaseProviderDialog } from "../PurchaseProviders/hooks";
import { emptyPurchaseProviderForm } from "../PurchaseProviders/utils";
import { EditTransactionDialog } from "../Transactions/components";
import { useEditTransaction } from "../Transactions/hooks";
import { AddSubscriptionProviderDialog } from "../SubscriptionProviders/components";
import { useAddSubscriptionProviderDialog } from "../SubscriptionProviders/hooks";
import { emptyAddSubscriptionProviderForm } from "../SubscriptionProviders/utils";

import {
  AddSubscriptionBillingLogDialog,
  EditSubscriptionBillingLogDialog,
  SubscriptionActivitySidebar,
  SubscriptionForm,
} from "./components";
import {
  useAddSubscriptionBillingLogDialog,
  useDeleteSubscriptionBillingLogDialog,
  useEditSubscriptionBillingLogDialog,
} from "./hooks";
import type { SubscriptionFormType } from "./types";
import {
  emptySubscriptionForm,
  subscriptionDtoToForm,
  subscriptionFormToCreateDto,
  subscriptionFormToUpdateDto,
} from "./utils";
import "./styles.css";

const parseSubscriptionId = (value?: string): number | null => {
  if (!value) return null;

  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return null;

  return parsed;
};

export function SubscriptionEditor() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  useEscapeToLeave(() => navigate(AppRoutes.subscriptions));
  const { showSuccessNotification } = useNotification();
  const handleMutationError = useMutationErrorHandler();
  const invalidateCatalogs = useInvalidateCatalogs();

  const manager = useManager();
  const subscriptionsClient =
    "Subscriptions" in manager ? manager.Subscriptions : null;

  const { subscriptionId: subscriptionIdParam } = useParams();
  const subscriptionId = useMemo(
    () => parseSubscriptionId(subscriptionIdParam),
    [subscriptionIdParam],
  );

  const isEditMode = !!subscriptionIdParam;
  const invalidEditRoute = isEditMode && !subscriptionId;

  const title = isEditMode
    ? t("_pages:subscriptions.forms.edit")
    : t("_pages:subscriptions.forms.add");
  const addBillingLog = useAddSubscriptionBillingLogDialog();
  const deleteBillingLog =
    useDeleteSubscriptionBillingLogDialog(subscriptionId);
  const queryClient = useQueryClient();
  // Editing a payment's transaction can change the billing log amount.
  const editTransaction = useEditTransaction({
    onSuccess: () =>
      queryClient.invalidateQueries({ ...SubscriptionsQueryKeys.all() }),
  });

  const {
    control,
    handleSubmit,
    isLoading: isSubmitting,
    onSubmit,
    reset,
    setValue,
  } = useMutationForm<
    SubscriptionFormType,
    SubscriptionFormType,
    SubscriptionDto,
    SubscriptionFormType
  >({
    defaultValues: emptySubscriptionForm,
    queryKey: SubscriptionsQueryKeys.all().queryKey,
    mutationFn: async (values: SubscriptionFormType) => {
      if (!subscriptionsClient) {
        throw new Error("subscriptions.featureDisabled");
      }

      if (isEditMode) {
        if (!subscriptionId) {
          throw new Error("Invalid subscription id");
        }

        return await subscriptionsClient.update(
          subscriptionFormToUpdateDto(values),
        );
      }

      return await subscriptionsClient.insert(
        subscriptionFormToCreateDto(values),
      );
    },
    onSuccess: async () => {
      // Shared catalog items used here are cloned into the user's account.
      await invalidateCatalogs();
      showSuccessNotification({
        message: isEditMode
          ? t("_pages:common.actions.edit.successMessage")
          : t("_pages:common.actions.add.successMessage"),
      });

      navigate(AppRoutes.subscriptions);
    },
    onError: (error) =>
      handleMutationError(error, {
        uniqueKey: "_entities:subscription.name.unique",
        badRequest: { fallbackKey: "_pages:featureFlags.moduleUnavailable" },
      }),
  });

  const subscriptionQuery = useQuery({
    queryKey: [
      ...SubscriptionsQueryKeys.all().queryKey,
      "detail",
      subscriptionId,
    ],
    enabled: !!subscriptionsClient && !!subscriptionId && !invalidEditRoute,
    queryFn: async () => {
      if (!subscriptionsClient || !subscriptionId) {
        throw new Error("subscriptions.featureDisabled");
      }

      return await subscriptionsClient.getById(subscriptionId);
    },
  });
  const editBillingLog = useEditSubscriptionBillingLogDialog(
    subscriptionQuery.data ?? null,
    editTransaction.openDialog,
  );

  const subscriptionBillingLogsQuery = useQuery({
    queryKey: [
      ...SubscriptionsQueryKeys.all().queryKey,
      "billing-logs",
      subscriptionId,
    ],
    enabled:
      !!subscriptionsClient &&
      !!subscriptionId &&
      !invalidEditRoute &&
      isEditMode &&
      !!subscriptionQuery.data,
    queryFn: async () => {
      if (!subscriptionsClient || !subscriptionId) {
        throw new Error("subscriptions.featureDisabled");
      }

      return await subscriptionsClient.getBillingLogs(subscriptionId, {
        currentPage: 0,
        pageSize: 10,
      });
    },
  });

  const handleCurrencyCreated = useCallback(
    (currency: CommonCurrencyDto) => {
      if (!setValue) return;

      setValue("currency", currency, {
        shouldDirty: true,
        shouldValidate: true,
      });
    },
    [setValue],
  );

  const handleSubscriptionProviderCreated = useCallback(
    (provider: CommonSubscriptionProviderDto) => {
      if (!setValue) return;

      setValue("provider", provider, {
        shouldDirty: true,
        shouldValidate: true,
      });
    },
    [setValue],
  );

  const handlePurchaseProviderCreated = useCallback(
    (purchaseProvider: CommonPurchaseProviderDto) => {
      if (!setValue) return;

      setValue("purchaseProvider", purchaseProvider, {
        shouldDirty: true,
        shouldValidate: true,
      });
    },
    [setValue],
  );

  const addCurrency = useAddCurrency({ onCreated: handleCurrencyCreated });
  const addSubscriptionProvider = useAddSubscriptionProviderDialog({
    onCreated: handleSubscriptionProviderCreated,
  });
  const addPurchaseProvider = useAddPurchaseProviderDialog({
    onCreated: handlePurchaseProviderCreated,
  });
  const openAddCurrencyDialog = addCurrency.openDialog;
  const openAddPurchaseProviderDialog = addPurchaseProvider.openDialog;
  const openAddSubscriptionProviderDialog = addSubscriptionProvider.openDialog;

  const handleCreateCurrency = useCallback(
    (inputValue: string) => {
      openAddCurrencyDialog({
        values: {
          ...addEmptyCurrency,
          name: inputValue,
        },
      });
    },
    [openAddCurrencyDialog],
  );

  const handleCreateSubscriptionProvider = useCallback(
    (inputValue: string) => {
      openAddSubscriptionProviderDialog({
        values: {
          ...emptyAddSubscriptionProviderForm,
          name: inputValue,
        },
      });
    },
    [openAddSubscriptionProviderDialog],
  );

  const handleCreatePurchaseProvider = useCallback(
    (inputValue: string) => {
      openAddPurchaseProviderDialog({
        values: {
          ...emptyPurchaseProviderForm,
          name: inputValue,
        },
      });
    },
    [openAddPurchaseProviderDialog],
  );

  useEffect(() => {
    if (!subscriptionQuery.data) return;
    reset?.(subscriptionDtoToForm(subscriptionQuery.data));
  }, [reset, subscriptionQuery.data]);

  useEffect(() => {
    if (isEditMode) return;
    reset?.(emptySubscriptionForm);
  }, [isEditMode, reset]);

  const editorActions = useMemo(() => {
    if (!isEditMode || !subscriptionQuery.data) return [];

    return [addBillingLog.action(subscriptionQuery.data)];
  }, [addBillingLog, isEditMode, subscriptionQuery.data]);

  useMobileNavbar(title, editorActions);

  const isLoading = isSubmitting || (isEditMode && subscriptionQuery.isLoading);

  return (
    <Page
      showBackButton
      title={title}
      isLoading={isEditMode && subscriptionQuery.isLoading}
      actions={editorActions}
      queryKey={SubscriptionsQueryKeys.all().queryKey}
    >
      {invalidEditRoute ? (
        <QueryError error={new Error(t("_accessibility:errors.404"))} />
      ) : subscriptionQuery.error ? (
        <QueryError
          error={
            new Error(
              parseErrorMessage(
                subscriptionQuery.error,
                t("_accessibility:errors.500"),
              ),
            )
          }
        />
      ) : (
        <div className="subscription-editor-layout">
          <div className="subscription-editor-form">
            <FormContainer<SubscriptionFormType>
              handleSubmit={handleSubmit}
              onSubmit={onSubmit}
              isLoading={isLoading}
              onCancel={() => navigate(AppRoutes.subscriptions)}
              submitLabel={t("_accessibility:buttons.save")}
              cancelLabel={t("_accessibility:buttons.cancel")}
              submitDisabled={isLoading}
              cancelDisabled={isLoading}
              renderActions={({
                buttonProps,
                cancelLabel,
                onCancel,
                submitLabel,
              }) => (
                <div className="subscription-editor-actions">
                  <Button
                    {...buttonProps.submit}
                    variant="submit"
                    color="primary"
                    className="subscription-editor-action-button"
                  >
                    {submitLabel}
                  </Button>
                  <Button
                    {...buttonProps.cancel}
                    variant="outlined"
                    onClick={onCancel}
                    className="subscription-editor-action-button"
                  >
                    {cancelLabel}
                  </Button>
                </div>
              )}
            >
              <div className="subscription-editor-form-content">
                <SubscriptionForm
                  control={control}
                  isLoading={isLoading}
                  setValue={setValue}
                  mode={isEditMode ? FormMode.Edit : FormMode.Add}
                  onCreateCurrency={handleCreateCurrency}
                  onCreateProvider={handleCreateSubscriptionProvider}
                  onCreatePurchaseProvider={handleCreatePurchaseProvider}
                />
              </div>
            </FormContainer>
          </div>
          {isEditMode && subscriptionId ? (
            <SubscriptionActivitySidebar
              startsAt={subscriptionQuery.data?.startsAt}
              lastPaidAt={subscriptionQuery.data?.lastPaidAt}
              nextRenewalAt={subscriptionQuery.data?.nextRenewalAt}
              billingLogs={subscriptionBillingLogsQuery.data?.items ?? []}
              billingLogsLoading={subscriptionBillingLogsQuery.isLoading}
              billingLogsError={subscriptionBillingLogsQuery.error}
              onEditBillingLog={editBillingLog.openBillingLog}
              onDeleteBillingLog={(log) => {
                void deleteBillingLog.onClick(log.id);
              }}
            />
          ) : null}
          <AddSubscriptionBillingLogDialog {...addBillingLog} />
          <EditSubscriptionBillingLogDialog {...editBillingLog} />
          {/* After the payment dialog so it stacks above it. */}
          <EditTransactionDialog
            {...editTransaction}
            dateLockedInfo={t(
              "_pages:subscriptions.actions.editBillingLog.dateLocked",
            )}
          />
          <ConfirmationDialog {...deleteBillingLog} />
          <AddCurrencyDialog {...addCurrency} />
          <AddSubscriptionProviderDialog {...addSubscriptionProvider} />
          <AddPurchaseProviderDialog {...addPurchaseProvider} />
        </div>
      )}
    </Page>
  );
}
