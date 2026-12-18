import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Controller, useWatch } from "react-hook-form";

// @sito/dashboard-app
import {
  enumToKeyValueArray,
  useAuth,
  ParagraphInput,
} from "@sito/dashboard-app";
// @sito/dashboard
import {
  CheckInput,
  classNames,
  SelectInput,
  TextInput,
} from "@sito/dashboard";

// icons
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

// components
import { FieldWithInfo } from "../../../components/FieldWithInfo";

// types
import type { TransactionCategoryFormPropsType } from "../types";

// hooks
import { useTransactionCategoriesCommon } from "hooks";

// lib
import { Tables, TransactionType } from "lib";

// utils
import { icons } from "../../Transactions/components/utils";
import {
  groupsFor,
  hasLeaves,
  normalizeTransactionCategoryColor,
  parsePercent,
} from "../utils";
import {
  CATEGORY_BUDGET_PERCENT_MAX,
  CATEGORY_BUDGET_PERCENT_MIN,
  CATEGORY_CODE_MAX,
} from "../constants";

import "./styles.css";

export function TransactionCategoryForm(
  props: TransactionCategoryFormPropsType,
) {
  const { control, isLoading, setValue, open } = props;
  const { t } = useTranslation();
  const { account } = useAuth();

  useEffect(() => {
    if (account && setValue) setValue("userId", account?.id ?? 0);
  }, [account, setValue, open]);

  const typeOptions = useMemo(
    () => [
      ...(enumToKeyValueArray(TransactionType)?.map(({ key, value }) => ({
        id: value as number,
        name: t(`_entities:transactionCategory.type.values.${key}`),
      })) ?? []),
    ],
    [t],
  );

  const { type, id, parentId } = useWatch({ control });
  const typeValue = Number(type ?? TransactionType.Out);
  const selfId = id ? Number(id) : undefined;
  const isGroup = parentId === null || parentId === undefined;
  const canBeAllocation = isGroup && typeValue === Number(TransactionType.Out);

  const categories = useTransactionCategoriesCommon();
  const locked = useMemo(
    () => hasLeaves(categories.data ?? [], selfId),
    [categories.data, selfId],
  );

  const groupOptions = useMemo(
    () => [
      { id: "", name: t("_entities:transactionCategory.parent.none") },
      ...groupsFor(categories.data ?? [], typeValue, selfId).map((group) => ({
        id: group.id,
        name: group.code ? `${group.code} · ${group.name}` : group.name,
      })),
    ],
    [categories.data, typeValue, selfId, t],
  );

  const auto = useWatch({ control, name: "auto" });

  useEffect(() => {
    if (auto && setValue) {
      setValue("name", t("_entities:transactionCategory.name.init"));
      setValue(
        "description",
        t("_entities:transactionCategory.description.init"),
      );
    }
  }, [open, auto, setValue, t]);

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
            maxLength={25}
            value={value ?? ""}
            autoComplete={`${Tables.TransactionCategories}-${t(
              "_entities:base.name.label",
            )}`}
            label={t("_entities:base.name.label")}
            placeholder={t("_entities:transactionCategory.name.placeholder")}
            {...rest}
          />
        )}
      />
      <FieldWithInfo info={t("_entities:transactionCategory.code.helper")}>
        <Controller
          control={control}
          name="code"
          disabled={isLoading}
          render={({ field: { value, ...rest } }) => (
            <TextInput
              id="code"
              maxLength={CATEGORY_CODE_MAX}
              value={value ?? ""}
              autoComplete="off"
              label={t("_entities:transactionCategory.code.label")}
              {...rest}
            />
          )}
        />
      </FieldWithInfo>
      <Controller
        control={control}
        name="color"
        disabled={isLoading}
        render={({ field: { value, ...rest } }) => (
          <TextInput
            required
            type="color"
            value={normalizeTransactionCategoryColor(value)}
            autoComplete={`${Tables.TransactionCategories}-${t(
              "_entities:base.color.label",
            )}`}
            label={t("_entities:base.color.label")}
            aria-label={t("_accessibility:labels.colorPicker")}
            inputClassName="transaction-category-color-input"
            {...rest}
          />
        )}
      />
      <div className="transaction-category-form-row">
        <Controller
          control={control}
          name="type"
          disabled={isLoading}
          render={({ field: { value, onChange, ...rest } }) => (
            <SelectInput
              required
              options={typeOptions}
              value={value}
              onChange={(e) => {
                onChange(e.target.value);
                // A group of another type is not valid, and kind only
                // applies to Out: drop both rather than save a bad pair.
                setValue?.("parentId", null);
                setValue?.("isAllocation", false);
              }}
              label={t("_entities:transactionCategory.type.label")}
              inputClassName="transaction-category-form-type-input"
              {...rest}
            >
              <FontAwesomeIcon
                icon={icons[type ?? 0]}
                className={classNames(
                  "transaction-category-form-type-icon vertical-center",
                  Number(type) === Number(TransactionType.In)
                    ? "transaction-category-form-type-icon--income inverted-success"
                    : "transaction-category-form-type-icon--expense inverted-error",
                )}
              />
            </SelectInput>
          )}
        />
      </div>
      <Controller
        control={control}
        name="parentId"
        disabled={isLoading || locked}
        render={({ field: { value, onChange, ...rest } }) => (
          <SelectInput
            id="parentId"
            options={groupOptions}
            value={value ?? ""}
            onChange={(e) => {
              const next = e.target.value ? Number(e.target.value) : null;
              onChange(next);
              // Only a group carries kind and target.
              if (next !== null) {
                setValue?.("isAllocation", false);
                setValue?.("budgetPercent", "");
              }
            }}
            label={t("_entities:transactionCategory.parent.label")}
            helperText={
              locked
                ? t("_entities:transactionCategory.parent.locked")
                : undefined
            }
            {...rest}
          />
        )}
      />
      {canBeAllocation && (
        <Controller
          control={control}
          name="isAllocation"
          disabled={isLoading}
          render={({ field: { value, onChange, ...rest } }) => (
            <div className="transaction-category-form-allocation">
              <CheckInput
                {...rest}
                id="isAllocation"
                checked={!!value}
                label={t("_entities:transactionCategory.allocation.label")}
                onChange={(event) => onChange(event.currentTarget.checked)}
              />
              <p className="transaction-category-form-hint">
                {t("_entities:transactionCategory.allocation.helper")}
              </p>
            </div>
          )}
        />
      )}
      {isGroup && (
        <Controller
          control={control}
          name="budgetPercent"
          disabled={isLoading}
          rules={{
            validate: (value) => {
              if (!String(value ?? "").trim()) return true;
              const parsed = parsePercent(String(value));
              return parsed !== null &&
                parsed >= CATEGORY_BUDGET_PERCENT_MIN &&
                parsed <= CATEGORY_BUDGET_PERCENT_MAX
                ? true
                : t("_entities:transactionCategory.budgetPercent.range");
            },
          }}
          render={({ field: { value, ...rest }, fieldState }) => (
            <TextInput
              id="budgetPercent"
              type="number"
              step="any"
              inputMode="decimal"
              min={CATEGORY_BUDGET_PERCENT_MIN}
              max={CATEGORY_BUDGET_PERCENT_MAX}
              value={value ?? ""}
              label={t("_entities:transactionCategory.budgetPercent.label")}
              helperText={fieldState.error?.message}
              {...rest}
            />
          )}
        />
      )}
      <Controller
        control={control}
        name="description"
        disabled={isLoading}
        render={({ field: { value, ...rest } }) => (
          <ParagraphInput
            maxLength={60}
            value={value ?? ""}
            autoComplete={`${Tables.TransactionCategories}-${t(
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
