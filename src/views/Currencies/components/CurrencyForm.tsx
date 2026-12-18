import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Controller } from "react-hook-form";

// @sito/dashboard-app
import { ParagraphInput } from "@sito/dashboard-app";
// @sito/dashboard
import { TextInput } from "@sito/dashboard";

// components
import { FieldWithInfo } from "../../../components/FieldWithInfo";

// types
import type { CurrencyFormPropsType } from "../types";

// lib
import { Tables } from "lib";

// providers
import { useAuth } from "@sito/dashboard-app";

export function CurrencyForm(props: CurrencyFormPropsType) {
  const { control, setValue, isLoading, open } = props;
  const { t } = useTranslation();
  const { account } = useAuth();

  useEffect(() => {
    if (account && setValue) setValue("userId", account?.id ?? 0);
  }, [account, setValue, open]);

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
            required
            maxLength={20}
            value={value ?? ""}
            autoComplete={`${Tables.Currencies}-${t(
              "_entities:base.name.label",
            )}`}
            label={t("_entities:base.name.label")}
            placeholder={t("_entities:currency.name.placeholder")}
            {...rest}
          />
        )}
      />
      <Controller
        control={control}
        rules={{
          required: t("_entities:currency.symbol.required"),
        }}
        name="symbol"
        disabled={isLoading}
        render={({ field: { value, ...rest } }) => (
          <TextInput
            required
            maxLength={20}
            value={value ?? ""}
            autoComplete={`${Tables.Currencies}-${t(
              "_entities:currency.symbol.label",
            )}`}
            label={t("_entities:currency.symbol.label")}
            placeholder={t("_entities:currency.symbol.placeholder")}
            {...rest}
          />
        )}
      />
      <FieldWithInfo info={t("_entities:currency.exchangeRate.helper")}>
        <Controller
          control={control}
          name="exchangeRate"
          disabled={isLoading}
          rules={{
            validate: (value) =>
              value === null ||
              value === undefined ||
              String(value).trim() === "" ||
              Number(value) > 0 ||
              t("_entities:currency.exchangeRate.greaterThanZero"),
          }}
          render={({ field: { value, ...rest } }) => (
            <TextInput
              type="number"
              min={0}
              step="any"
              value={value ?? ""}
              autoComplete="off"
              label={t("_entities:currency.exchangeRate.label")}
              placeholder={t("_entities:currency.exchangeRate.placeholder")}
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
            maxLength={60}
            value={value ?? ""}
            autoComplete={`${Tables.Currencies}-${t(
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
