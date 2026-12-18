import { useEffect, useMemo } from "react";
import { Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";

import type { Option } from "@sito/dashboard";
import { ParagraphInput } from "@sito/dashboard-app";
import {
  AutocompleteInput,
  Button,
  CheckInput,
  TextInput,
} from "@sito/dashboard";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faReceipt } from "@fortawesome/free-solid-svg-icons";

import { useCurrenciesCommon } from "hooks/queries/useCurrenciesCommon";
import { Tables } from "lib";

import type { AddSubscriptionBillingLogDialogPropsType } from "../types";

import "./styles.css";

export function SubscriptionBillingLogForm(
  props: AddSubscriptionBillingLogDialogPropsType,
) {
  const {
    control,
    editingBillingLog = false,
    isLoading,
    onEditTransaction,
    open,
    setValue,
    selectedSubscription,
  } = props;
  const { t } = useTranslation();

  const currenciesQuery = useCurrenciesCommon({ includeShared: true });

  const currencyOptions = useMemo(
    () => [...(currenciesQuery.data ?? [])] as Option[],
    [currenciesQuery.data],
  );

  useEffect(() => {
    if (!open || !selectedSubscription || !setValue || editingBillingLog)
      return;

    setValue("subscriptionId", selectedSubscription.id);
    setValue("amount", String(selectedSubscription.amount ?? ""));
    setValue("paidAt", new Date().toISOString().slice(0, 16));
    setValue("currency", selectedSubscription.currency ?? null);
    setValue("note", "");
    setValue(
      "autoCreateTransaction",
      !!selectedSubscription.autoCreateTransaction,
    );
  }, [editingBillingLog, open, selectedSubscription, setValue]);

  const formDisabled = isLoading || currenciesQuery.isLoading;

  return (
    <>
      <Controller
        control={control}
        render={({ field }) => <input {...field} type="hidden" />}
        name="subscriptionId"
      />

      {selectedSubscription ? (
        <p className="subscription-billing-log-current">
          {t("_pages:subscriptions.actions.billingLog.for")}:
          <strong className="subscription-billing-log-current-name">
            {selectedSubscription.name}
          </strong>
        </p>
      ) : null}

      <Controller
        control={control}
        rules={{
          validate: (value) => {
            if (
              value === undefined ||
              value === null ||
              (typeof value === "string" && value.trim().length === 0)
            ) {
              return true;
            }

            return (
              Number(value) > 0 ||
              t("_entities:subscriptionBillingLog.amount.greaterThanZero")
            );
          },
        }}
        name="amount"
        disabled={formDisabled}
        render={({ field: { value, ...rest } }) => (
          <TextInput
            type="number"
            min={0.01}
            step="0.01"
            value={value ?? ""}
            label={t("_entities:subscriptionBillingLog.amount.label")}
            placeholder={t(
              "_entities:subscriptionBillingLog.amount.placeholder",
            )}
            autoComplete={`${Tables.Subscriptions}-${t("_entities:subscriptionBillingLog.amount.label")}`}
            {...rest}
          />
        )}
      />

      <Controller
        control={control}
        rules={{
          required: t("_entities:subscriptionBillingLog.paidAt.required"),
        }}
        name="paidAt"
        disabled={formDisabled}
        render={({ field: { value, ...rest } }) => (
          <TextInput
            required
            type="datetime-local"
            value={value ?? ""}
            label={t("_entities:subscriptionBillingLog.paidAt.label")}
            autoComplete={`${Tables.Subscriptions}-${t("_entities:subscriptionBillingLog.paidAt.label")}`}
            {...rest}
          />
        )}
      />

      <Controller
        control={control}
        name="currency"
        disabled={formDisabled}
        render={({ field: { value, onChange, ...rest } }) => (
          <AutocompleteInput
            options={currencyOptions}
            value={value}
            onChange={(nextValue) => onChange(nextValue)}
            label={t("_entities:subscriptionBillingLog.currency.label")}
            placeholder={t(
              "_entities:subscriptionBillingLog.currency.placeholder",
            )}
            autoComplete={`${Tables.Subscriptions}-${t("_entities:subscriptionBillingLog.currency.label")}`}
            multiple={false}
            {...rest}
          />
        )}
      />

      <Controller
        control={control}
        name="note"
        disabled={formDisabled}
        render={({ field: { value, ...rest } }) => (
          <ParagraphInput
            maxLength={500}
            value={value ?? ""}
            label={t("_entities:subscriptionBillingLog.note.label")}
            placeholder={t("_entities:subscriptionBillingLog.note.placeholder")}
            autoComplete={`${Tables.Subscriptions}-${t("_entities:subscriptionBillingLog.note.label")}`}
            {...rest}
          />
        )}
      />

      {!editingBillingLog ? (
        <Controller
          control={control}
          name="autoCreateTransaction"
          disabled={formDisabled}
          render={({ field: { value, onChange, ...rest } }) => (
            <CheckInput
              {...rest}
              id="subscription-billing-log-auto-create-transaction"
              checked={!!value}
              label={t(
                "_entities:subscriptionBillingLog.autoCreateTransaction.label",
              )}
              inputClassName="subscription-billing-log-toggle-input"
              containerClassName="subscription-billing-log-toggle"
              onChange={(event) => onChange(event.currentTarget.checked)}
            />
          )}
        />
      ) : null}

      {editingBillingLog && onEditTransaction ? (
        <Button
          type="button"
          variant="outlined"
          className="subscription-billing-log-edit-transaction"
          disabled={formDisabled}
          onClick={onEditTransaction}
        >
          <FontAwesomeIcon icon={faReceipt} />
          {t("_pages:subscriptions.actions.editBillingLog.editTransaction")}
        </Button>
      ) : null}
    </>
  );
}
