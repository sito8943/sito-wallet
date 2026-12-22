import { useMemo } from "react";
import { Controller, useController, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

// @sito/dashboard
import { AutocompleteInput, State } from "@sito/dashboard";
import type { Option } from "@sito/dashboard";

// hooks
import { useTransactionCategoriesCommon } from "hooks";

// types
import type { MoveToGroupDialogPropsType } from "../types";

// utils
import {
  NEW_GROUP_NAME_MAX,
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

  const options = useMemo<Option[]>(
    () => [
      ...(mixed ? [] : targetGroupsFor(selected, all)).map((group) => ({
        id: String(group.id),
        name: group.code ? `${group.code} · ${group.name}` : group.name,
      })),
    ],
    [all, mixed, selected, t],
  );

  const isNew = groupId === NEW_GROUP_OPTION;
  // The new group's name comes from the autocomplete's "Create «…»" row.
  const {
    field: { value: newGroupName, onChange: setNewGroupName },
  } = useController({ control, name: "newGroupName" });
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
            if (value === NEW_GROUP_OPTION && !newGroupName.trim())
              return t("_pages:transactionCategories.move.required");
            return true;
          },
        }}
        render={({ field: { value, onChange, ...rest }, fieldState }) => (
          <AutocompleteInput
            id="move-group"
            multiple={false}
            options={options}
            value={
              value === NEW_GROUP_OPTION
                ? { id: NEW_GROUP_OPTION, name: newGroupName }
                : (options.find((option) => String(option.id) === value) ??
                  null)
            }
            onChange={(next) => {
              const picked = next as Option | null;
              onChange(picked ? String(picked.id) : "");
              if (!picked || picked.id !== NEW_GROUP_OPTION)
                setNewGroupName("");
            }}
            createOption={{
              onCreate: (name) => {
                const trimmed = name.trim();
                if (!trimmed) return;
                setNewGroupName(trimmed.slice(0, NEW_GROUP_NAME_MAX));
                onChange(NEW_GROUP_OPTION);
              },
              renderLabel: (name) =>
                t("_pages:transactionCategories.move.create", { name }),
            }}
            placeholder={t("_pages:transactionCategories.move.pick")}
            autoComplete="off"
            label={t("_entities:transactionCategory.parent.label")}
            state={fieldState.error ? State.error : State.default}
            helperText={fieldState.error?.message}
            {...rest}
          />
        )}
      />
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
