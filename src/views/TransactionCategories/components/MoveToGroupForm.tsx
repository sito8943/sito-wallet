import { useMemo } from "react";
import { Controller, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

// @sito/dashboard
import { SelectInput, State, TextInput } from "@sito/dashboard";

// hooks
import { useTransactionCategoriesCommon } from "hooks";

// types
import type { MoveToGroupDialogPropsType } from "../types";

// utils
import {
  NEW_GROUP_OPTION,
  hasMixedTypes,
  planMove,
  targetGroupsFor,
} from "../utils/moveToGroup";

export function MoveToGroupForm(props: MoveToGroupDialogPropsType) {
  const { control, isLoading } = props;
  const { t } = useTranslation();

  const categories = useTransactionCategoriesCommon();
  const all = useMemo(() => categories.data ?? [], [categories.data]);

  const selected = useWatch({ control, name: "categories" }) ?? [];
  const groupId = useWatch({ control, name: "groupId" }) ?? "";

  const mixed = hasMixedTypes(selected);

  const options = useMemo(
    () => [
      { id: "", name: t("_pages:transactionCategories.move.pick") },
      ...(mixed ? [] : targetGroupsFor(selected, all)).map((group) => ({
        id: String(group.id),
        name: group.code ? `${group.code} · ${group.name}` : group.name,
      })),
      {
        id: NEW_GROUP_OPTION,
        name: t("_pages:transactionCategories.move.new"),
      },
    ],
    [all, mixed, selected, t],
  );

  const isNew = groupId === NEW_GROUP_OPTION;
  const plan = useMemo(
    () => planMove(selected, all, groupId && !isNew ? Number(groupId) : null),
    [all, groupId, isNew, selected],
  );
  const skipped = selected.length - plan.movable.length;

  return (
    <>
      <p className="transaction-category-move-summary">
        {t("_pages:transactionCategories.move.summary", {
          count: selected.length,
        })}
      </p>
      {mixed ? (
        <p role="alert" className="transaction-category-move-warning">
          {t("_pages:transactionCategories.move.mixedTypes")}
        </p>
      ) : null}
      <Controller
        control={control}
        name="groupId"
        disabled={isLoading || mixed}
        rules={{
          validate: (value: string) => {
            if (mixed) return t("_pages:transactionCategories.move.mixedTypes");
            if (!value) return t("_pages:transactionCategories.move.required");
            return true;
          },
        }}
        render={({ field: { value, ...rest }, fieldState }) => (
          <SelectInput
            id="move-group"
            options={options}
            value={value ?? ""}
            label={t("_entities:transactionCategory.parent.label")}
            state={fieldState.error ? State.error : State.default}
            helperText={fieldState.error?.message}
            {...rest}
          />
        )}
      />
      {isNew && !mixed ? (
        <Controller
          control={control}
          name="newGroupName"
          disabled={isLoading}
          rules={{
            validate: (value: string) =>
              value.trim().length > 0 ||
              t("_pages:transactionCategories.move.nameRequired"),
          }}
          render={({ field: { value, ...rest }, fieldState }) => (
            <TextInput
              id="move-new-group-name"
              required
              maxLength={25}
              autoComplete="off"
              value={value ?? ""}
              label={t("_pages:transactionCategories.move.newName")}
              state={fieldState.error ? State.error : State.default}
              helperText={fieldState.error?.message}
              {...rest}
            />
          )}
        />
      ) : null}
      {groupId && !mixed ? (
        <p className="transaction-category-move-hint">
          {skipped
            ? t("_pages:transactionCategories.move.plan", {
                count: plan.movable.length,
                skipped,
              })
            : t("_pages:transactionCategories.move.planAll", {
                count: plan.movable.length,
              })}
        </p>
      ) : null}
    </>
  );
}
