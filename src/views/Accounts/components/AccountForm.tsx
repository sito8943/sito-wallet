import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Controller, useWatch } from "react-hook-form";

// @sito/dashboard
import type { Option } from "@sito/dashboard";
import {
  enumToKeyValueArray,
  useAuth,
  ParagraphInput,
} from "@sito/dashboard-app";
import { SelectInput, TextInput, AutocompleteInput } from "@sito/dashboard";

// icons
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

// components
import { FieldWithInfo } from "../../../components/FieldWithInfo";

// types
import type { AccountFormPropsType } from "../types";

// lib
import {
  Tables,
  AccountType,
  filterAllocationCategories,
  ACCOUNT_BANK_OPTIONS,
  isCardAccountType,
  isSavingAccountType,
  supportsBankName,
} from "lib";

// utils
import { icons } from "./utils";

// components
import { SavingsInterestField } from "./SavingsInterestField";
import { CardRewardsField } from "./CardRewardsField";

// hooks
import { useCurrenciesCommon } from "hooks/queries/useCurrenciesCommon";
import { useTransactionCategoriesCommon } from "hooks/queries/useTransactionCategoriesCommon";

import "./styles.css";

export function AccountForm(props: AccountFormPropsType) {
  const { control, isLoading, setValue, open, onCreateCurrency } = props;
  const { t } = useTranslation();
  const { account } = useAuth();

  useEffect(() => {
    if (account && setValue) setValue("userId", account?.id ?? 0);
  }, [account, setValue, open]);

  const currencies = useCurrenciesCommon({ includeShared: true });

  const currencyOptions = useMemo(
    () => [...(currencies?.data ?? [])] as Option[],
    [currencies.data],
  );

  const categories = useTransactionCategoriesCommon();
  const allocationOptions = useMemo(
    () => [
      { id: "", name: t("_entities:account.allocationCategory.none") },
      ...filterAllocationCategories(categories.data ?? []).map(
        ({ id, name }) => ({ id, name }),
      ),
    ],
    [categories.data, t],
  );

  const typeOptions = useMemo(
    () => [
      ...(enumToKeyValueArray(AccountType)?.map(({ key, value }) => ({
        id: value as number,
        name: t(`_entities:account.type.values.${key}`),
      })) ?? []),
    ],
    [t],
  );

  const bankOptions = useMemo(
    () => [
      { id: "", name: t("_entities:account.bank.placeholder") },
      ...ACCOUNT_BANK_OPTIONS.map(({ label }) => ({ id: label, name: label })),
    ],
    [t],
  );

  const { type, id } = useWatch({ control });
  const hasBank = supportsBankName(type);
  const isSaving = isSavingAccountType(type);
  const isCard = isCardAccountType(type);

  return (
    <>
      <Controller
        control={control}
        render={({ field }) => <input {...field} type="hidden" />}
        name="id"
      />
      <Controller
        control={control}
        render={({ field }) => <input {...field} type="hidden" />}
        name="userId"
      />
      <Controller
        control={control}
        rules={{
          required: t("_entities:base.name.required"),
        }}
        name="name"
        disabled={isLoading}
        render={({ field: { value, ...rest } }) => (
          <TextInput
            id="name"
            required
            maxLength={20}
            value={value ?? ""}
            autoComplete={`${Tables.Accounts}-${t(
              "_entities:base.name.label",
            )}`}
            label={t("_entities:base.name.label")}
            placeholder={t("_entities:account.name.placeholder")}
            {...rest}
          />
        )}
      />
      {!id && (
        <Controller
          control={control}
          rules={{
            required: t("_entities:account.balance.required"),
          }}
          name="balance"
          disabled={isLoading}
          render={({ field: { value, ...rest } }) => (
            <TextInput
              id="balance"
              required
              maxLength={20}
              value={value ?? ""}
              type="number"
              step="any"
              autoComplete={`${Tables.Accounts}-${t(
                "_entities:account.balance.initial",
              )}`}
              label={t("_entities:account.balance.initial")}
              placeholder={t("_entities:account.balance.placeholder")}
              {...rest}
            />
          )}
        />
      )}
      <div className="account-form-row">
        <Controller
          control={control}
          name="type"
          disabled={isLoading}
          render={({ field: { value, onChange, ...rest } }) => (
            <SelectInput
              id="type"
              required
              options={typeOptions}
              value={value}
              onChange={(e) => onChange(Number(e.target.value))}
              label={t("_entities:account.type.label")}
              inputClassName="account-form-type-input"
              {...rest}
            >
              <FontAwesomeIcon
                icon={icons[type ?? 0]}
                className="account-form-type-icon vertical-center"
              />
            </SelectInput>
          )}
        />
        <Controller
          control={control}
          name="currency"
          rules={{
            required: t("_entities:account.currency.required"),
          }}
          disabled={isLoading}
          render={({ field: { value, onChange, ...rest } }) => (
            <AutocompleteInput
              id="currency"
              required
              options={currencyOptions}
              value={value}
              autoComplete={`${Tables.Accounts}-${t(
                "_entities:account.currency.label",
              )}`}
              onChange={(v) => onChange(v)}
              label={t("_entities:account.currency.label")}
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
      {hasBank && (
        <Controller
          control={control}
          name="bankName"
          disabled={isLoading}
          render={({ field: { value, onChange, ...rest } }) => (
            <SelectInput
              id="bankName"
              options={bankOptions}
              value={value ?? ""}
              onChange={(e) => onChange(e.target.value)}
              label={t("_entities:account.bank.label")}
              {...rest}
            />
          )}
        />
      )}
      {isSaving && (
        <SavingsInterestField
          control={control}
          setValue={setValue}
          isLoading={isLoading}
        />
      )}
      {isCard && (
        <CardRewardsField
          control={control}
          setValue={setValue}
          isLoading={isLoading}
        />
      )}
      <FieldWithInfo info={t("_entities:account.allocationCategory.helper")}>
        <Controller
          control={control}
          name="allocationCategoryId"
          disabled={isLoading}
          render={({ field: { value, onChange, ...rest } }) => (
            <SelectInput
              id="allocationCategoryId"
              options={allocationOptions}
              value={value ?? ""}
              onChange={(e) =>
                onChange(e.target.value ? Number(e.target.value) : null)
              }
              label={t("_entities:account.allocationCategory.label")}
              {...rest}
            />
          )}
        />
      </FieldWithInfo>
      <Controller
        control={control}
        name="description"
        disabled={isLoading}
        render={({ field: { value, ...rest } }) => (
          <ParagraphInput
            id="description"
            maxLength={60}
            value={value ?? ""}
            autoComplete={`${Tables.Accounts}-${t(
              "_entities:base.description.label",
            )}`}
            label={t("_entities:base.description.label")}
            placeholder={t("_entities:base.description.placeholder")}
            {...rest}
          />
        )}
      />
    </>
  );
}
