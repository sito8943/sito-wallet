import { useCallback } from "react";

// hooks
import { useAddTransactionCategoryDialog } from "../../TransactionCategories/hooks";

// utils
import { addEmptyTransactionCategory } from "../../TransactionCategories/utils";

// lib
import {
  normalizeSelectedTransactionCategories,
  TransactionType,
  type CommonTransactionCategoryDto,
} from "lib";

// types
import type { TransactionFormPropsType } from "../types";

/**
 * "Create «name»" in the transaction's category picker: opens the add category
 * dialog with the typed name (and the type of the categories already picked,
 * else expense) and adds the saved category to the selection. Render
 * `<AddTransactionCategoryDialog {...dialog} />` next to the transaction dialog.
 */
export function useInlineCategoryCreate({
  getValues,
  setValue,
}: Pick<TransactionFormPropsType, "getValues" | "setValue">) {
  const readSelected = useCallback(
    (): CommonTransactionCategoryDto[] => getValues?.("categories") ?? [],
    [getValues],
  );

  const dialog = useAddTransactionCategoryDialog({
    onCreated: (category) =>
      setValue?.(
        "categories",
        normalizeSelectedTransactionCategories([...readSelected(), category]),
        { shouldDirty: true, shouldValidate: true },
      ),
  });
  const { openDialog } = dialog;

  const onCreate = useCallback(
    (name: string) =>
      openDialog({
        values: {
          ...addEmptyTransactionCategory,
          name: name.trim(),
          type: readSelected()[0]?.type ?? TransactionType.Out,
        },
      }),
    [openDialog, readSelected],
  );

  return { onCreate, dialog };
}
