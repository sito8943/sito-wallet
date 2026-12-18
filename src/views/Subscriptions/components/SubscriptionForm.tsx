import { useMemo } from "react";
import { Controller, useFormState, useWatch } from "react-hook-form";

// @sito/dashboard
import type { Option } from "@sito/dashboard";
import { ParagraphInput } from "@sito/dashboard-app";
import {
  AutocompleteInput,
  CheckInput,
  SelectInput,
  TextInput,
  useTranslation,
} from "@sito/dashboard";

// hooks
import {
  usePurchaseProvidersCommon,
  useSubscriptionProvidersCommon,
} from "hooks";
import { useAccountsCommon } from "../../../hooks/queries/useAccountsCommon";
import { useCurrenciesCommon } from "../../../hooks/queries/useCurrenciesCommon";
import { useTransactionCategoriesCommon } from "../../../hooks/queries/useTransactionCategoriesCommon";

// lib
import type { CommonTransactionCategoryDto } from "lib";
import {
  FormMode,
  normalizeSelectedTransactionCategories,
  nowDateTimeLocal,
  SUBSCRIPTION_BILLING_UNITS,
  SUBSCRIPTION_STATUSES,
  Tables,
} from "lib";

// types
import type { SubscriptionFormPropsType } from "../types";
import { isValidPickedRenewalDate } from "../utils";

import "./styles.css";

export function SubscriptionForm(props: SubscriptionFormPropsType) {
  const {
    control,
    isLoading,
    mode = FormMode.Add,
    onCreateCurrency,
    onCreateProvider,
    onCreatePurchaseProvider,
    setValue,
  } = props;
  const { t } = useTranslation();

  const providersQuery = useSubscriptionProvidersCommon({
    onlyEnabled: true,
    includeShared: true,
  });
  const purchaseProvidersQuery = usePurchaseProvidersCommon({
    includeShared: true,
  });
  const currenciesQuery = useCurrenciesCommon({ includeShared: true });
  const accountsQuery = useAccountsCommon();
  const categoriesQuery = useTransactionCategoriesCommon({
    includeShared: true,
  });

  const providerOptions = useMemo(
    () => [...(providersQuery.data ?? [])] as Option[],
    [providersQuery.data],
  );

  const purchaseProviderOptions = useMemo(
    () => [...(purchaseProvidersQuery.data ?? [])] as Option[],
    [purchaseProvidersQuery.data],
  );

  const currencyOptions = useMemo(
    () => [...(currenciesQuery.data ?? [])] as Option[],
    [currenciesQuery.data],
  );

  const accountOptions = useMemo(
    () => [...(accountsQuery.data ?? [])] as Option[],
    [accountsQuery.data],
  );

  const categoryOptions = useMemo(
    () =>
      (categoriesQuery.data ?? []).map((category) => ({
        ...category,
        name: category.auto
          ? t("_entities:transactionCategory.name.init")
          : category.name,
      })) as CommonTransactionCategoryDto[],
    [categoriesQuery.data, t],
  );

  const billingUnitOptions = useMemo(
    () =>
      SUBSCRIPTION_BILLING_UNITS.map((unit) => ({
        id: unit,
        name: t(`_entities:subscription.billingUnit.values.${unit}`),
      })),
    [t],
  );

  const statusOptions = useMemo(
    () =>
      SUBSCRIPTION_STATUSES.map((status) => ({
        id: status,
        name: t(`_entities:subscription.status.values.${status}`),
      })),
    [t],
  );

  const currentPurchaseProvider = useWatch({
    control,
    name: "purchaseProvider",
  });

  // Picking a provider that has a linked seller fills "Paid to" when empty.
  const prefillLinkedSeller = (provider: unknown) => {
    const sellerId = (provider as { purchaseProviderId?: number | null } | null)
      ?.purchaseProviderId;
    if (!sellerId || currentPurchaseProvider) return;
    const seller = purchaseProvidersQuery.data?.find(
      (option) => option.id === sellerId,
    );
    if (seller) {
      setValue?.("purchaseProvider", seller, { shouldDirty: true });
    }
  };

  const autoCreateTransaction = useWatch({
    control,
    name: "autoCreateTransaction",
  });
  const { defaultValues } = useFormState({ control });
  const loadedNextRenewalAt = defaultValues?.nextRenewalAt;

  const formDisabled =
    isLoading ||
    providersQuery.isLoading ||
    purchaseProvidersQuery.isLoading ||
    currenciesQuery.isLoading ||
    accountsQuery.isLoading ||
    categoriesQuery.isLoading;

  return (
    <>
      <Controller
        control={control}
        render={({ field }) => <input {...field} type="hidden" />}
        name="id"
      />

      <div className="subscription-form-grid">
        <Controller
          control={control}
          rules={{
            required: t("_entities:base.name.required"),
          }}
          name="name"
          disabled={formDisabled}
          render={({ field: { value, ...rest } }) => (
            <TextInput
              required
              maxLength={120}
              value={value ?? ""}
              label={t("_entities:base.name.label")}
              placeholder={t("_entities:subscription.name.placeholder")}
              autoComplete={`${Tables.Subscriptions}-${t("_entities:base.name.label")}`}
              {...rest}
            />
          )}
        />

        <Controller
          control={control}
          rules={{
            required: t("_entities:subscription.provider.required"),
          }}
          name="provider"
          disabled={formDisabled}
          render={({ field: { value, onChange, ...rest } }) => (
            <AutocompleteInput
              required
              options={providerOptions}
              value={value}
              onChange={(nextValue) => {
                onChange(nextValue);
                prefillLinkedSeller(nextValue);
              }}
              label={t("_entities:subscription.provider.label")}
              placeholder={t("_entities:subscription.provider.placeholder")}
              autoComplete={`${Tables.Subscriptions}-${t("_entities:subscription.provider.label")}`}
              multiple={false}
              createOption={
                onCreateProvider
                  ? {
                      onCreate: onCreateProvider,
                      renderLabel: (inputValue) =>
                        t("_accessibility:labels.createOption", {
                          name: inputValue,
                        }),
                    }
                  : undefined
              }
              {...rest}
            />
          )}
        />

        <Controller
          control={control}
          name="purchaseProvider"
          disabled={formDisabled}
          render={({ field: { value, onChange, ...rest } }) => (
            <AutocompleteInput
              options={purchaseProviderOptions}
              value={value ?? null}
              onChange={(nextValue) => onChange(nextValue ?? null)}
              label={t("_entities:subscription.purchaseProvider.label")}
              placeholder={t(
                "_entities:subscription.purchaseProvider.placeholder",
              )}
              autoComplete={`${Tables.Subscriptions}-${t("_entities:subscription.purchaseProvider.label")}`}
              multiple={false}
              createOption={
                onCreatePurchaseProvider
                  ? {
                      onCreate: onCreatePurchaseProvider,
                      renderLabel: (name) =>
                        t("_entities:transaction.purchaseProvider.create", {
                          name,
                        }),
                    }
                  : undefined
              }
              {...rest}
            />
          )}
        />

        <div className="subscription-form-frequency-grid">
          <Controller
            control={control}
            rules={{
              required: t("_entities:subscription.billingFrequency.required"),
              validate: (value) =>
                Number(value) >= 1 ||
                t("_entities:subscription.billingFrequency.greaterThanZero"),
            }}
            name="billingFrequency"
            disabled={formDisabled}
            render={({ field: { value, ...rest } }) => (
              <TextInput
                required
                type="number"
                min={1}
                step={1}
                value={value ?? ""}
                label={t("_entities:subscription.billingFrequency.label")}
                placeholder={t(
                  "_entities:subscription.billingFrequency.placeholder",
                )}
                autoComplete={`${Tables.Subscriptions}-${t("_entities:subscription.billingFrequency.label")}`}
                {...rest}
              />
            )}
          />

          <Controller
            control={control}
            rules={{
              required: t("_entities:subscription.billingUnit.required"),
            }}
            name="billingUnit"
            disabled={formDisabled}
            render={({ field: { value, onChange, ...rest } }) => (
              <SelectInput
                required
                options={billingUnitOptions}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                label={t("_entities:subscription.billingUnit.label")}
                {...rest}
              />
            )}
          />
        </div>
        <Controller
          control={control}
          name="notificationDaysBefore"
          disabled={formDisabled}
          render={({ field: { value, ...rest } }) => (
            <TextInput
              type="number"
              min={0}
              step={1}
              value={value ?? ""}
              label={t("_entities:subscription.notificationDaysBefore.label")}
              placeholder={t(
                "_entities:subscription.notificationDaysBefore.placeholder",
              )}
              autoComplete={`${Tables.Subscriptions}-${t("_entities:subscription.notificationDaysBefore.label")}`}
              {...rest}
            />
          )}
        />
        {mode !== FormMode.Add && (
          <Controller
            control={control}
            rules={{
              required: t("_entities:subscription.status.required"),
            }}
            name="status"
            disabled={formDisabled}
            render={({ field: { value, onChange, ...rest } }) => (
              <SelectInput
                required
                options={statusOptions}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                label={t("_entities:subscription.status.label")}
                {...rest}
              />
            )}
          />
        )}
        {mode !== FormMode.Add && (
          <Controller
            control={control}
            name="nextRenewalAt"
            disabled={formDisabled}
            rules={{
              validate: (value) =>
                isValidPickedRenewalDate(value, loadedNextRenewalAt) ||
                t("_entities:subscription.nextRenewalAt.future"),
            }}
            render={({ field: { value, ...rest } }) => (
              <TextInput
                type="datetime-local"
                min={nowDateTimeLocal()}
                value={value ?? ""}
                label={t("_entities:subscription.nextRenewalAt.label")}
                autoComplete={`${Tables.Subscriptions}-${t("_entities:subscription.nextRenewalAt.label")}`}
                {...rest}
              />
            )}
          />
        )}
      </div>

      <Controller
        control={control}
        name="description"
        disabled={formDisabled}
        render={({ field: { value, ...rest } }) => (
          <ParagraphInput
            maxLength={500}
            value={value ?? ""}
            label={t("_entities:base.description.label")}
            placeholder={t("_entities:base.description.placeholder")}
            autoComplete={`${Tables.Subscriptions}-${t("_entities:base.description.label")}`}
            {...rest}
          />
        )}
      />

      <Controller
        control={control}
        name="autoCreateTransaction"
        disabled={formDisabled}
        render={({ field: { value, onChange, ...rest } }) => (
          <CheckInput
            {...rest}
            id="subscription-auto-create-transaction"
            checked={!!value}
            label={t("_entities:subscription.autoCreateTransaction.label")}
            inputClassName="subscription-form-toggle-input"
            containerClassName="subscription-form-toggle"
            onChange={(event) => onChange(event.currentTarget.checked)}
          />
        )}
      />

      <div className="subscription-form-grid">
        <Controller
          control={control}
          rules={{
            required: t("_entities:subscription.amount.required"),
          }}
          name="amount"
          disabled={formDisabled}
          render={({ field: { value, ...rest } }) => (
            <TextInput
              required
              type="number"
              min={0.01}
              step={0.01}
              value={value ?? ""}
              label={t("_entities:subscription.amount.label")}
              placeholder={t("_entities:subscription.amount.placeholder")}
              autoComplete={`${Tables.Subscriptions}-${t("_entities:subscription.amount.label")}`}
              {...rest}
            />
          )}
        />
        <Controller
          control={control}
          rules={
            autoCreateTransaction
              ? { required: t("_entities:subscription.currency.required") }
              : undefined
          }
          name="currency"
          disabled={formDisabled}
          render={({ field: { value, onChange, ...rest } }) => (
            <AutocompleteInput
              required={!!autoCreateTransaction}
              options={currencyOptions}
              value={value}
              onChange={(nextValue) => onChange(nextValue)}
              label={t("_entities:subscription.currency.label")}
              placeholder={t("_entities:subscription.currency.placeholder")}
              autoComplete={`${Tables.Subscriptions}-${t("_entities:subscription.currency.label")}`}
              multiple={false}
              createOption={
                onCreateCurrency
                  ? {
                      onCreate: onCreateCurrency,
                      renderLabel: (inputValue) =>
                        t("_accessibility:labels.createOption", {
                          name: inputValue,
                        }),
                    }
                  : undefined
              }
              {...rest}
            />
          )}
        />
      </div>

      {autoCreateTransaction && (
        <div className="subscription-form-grid">
          <Controller
            control={control}
            name="account"
            disabled={formDisabled}
            rules={{
              required: t("_entities:subscription.account.requiredWhenAuto"),
            }}
            render={({ field: { value, onChange, ...rest } }) => (
              <AutocompleteInput
                required={!!autoCreateTransaction}
                options={accountOptions}
                value={value}
                onChange={(nextValue) => onChange(nextValue)}
                label={t("_entities:subscription.account.label")}
                placeholder={t("_entities:subscription.account.placeholder")}
                autoComplete={`${Tables.Subscriptions}-${t("_entities:subscription.account.label")}`}
                multiple={false}
                {...rest}
              />
            )}
          />
          <Controller
            control={control}
            name="categories"
            disabled={formDisabled}
            rules={{
              validate: (value) => {
                if (!autoCreateTransaction) return true;

                return (
                  (Array.isArray(value) && value.length > 0) ||
                  t("_entities:subscription.category.requiredWhenAuto")
                );
              },
            }}
            render={({ field: { value, onChange, ...rest } }) => (
              <AutocompleteInput
                required={!!autoCreateTransaction}
                options={categoryOptions}
                value={Array.isArray(value) ? value : []}
                onChange={(nextValue) =>
                  onChange(
                    normalizeSelectedTransactionCategories(
                      Array.isArray(nextValue)
                        ? (nextValue as CommonTransactionCategoryDto[])
                        : [],
                    ),
                  )
                }
                label={t("_entities:subscription.category.label")}
                placeholder={t("_entities:subscription.category.placeholder")}
                autoComplete={`${Tables.Subscriptions}-${t("_entities:subscription.category.label")}`}
                multiple
                {...rest}
              />
            )}
          />
        </div>
      )}
    </>
  );
}
