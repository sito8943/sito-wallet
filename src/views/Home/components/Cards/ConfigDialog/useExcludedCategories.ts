import { useWatch } from "react-hook-form";
import type { Control, FieldValues, UseFormSetValue } from "react-hook-form";

// lib
import type { CommonTransactionCategoryDto } from "lib";

// hooks
import { useResolvedIds } from "./useResolvedIds";

// types
import type { ExcludedCategoriesFormType } from "./types";

/**
 * Only the excluded ids are stored: resolve them to objects (fresh names,
 * deleted items dropped) when the dialog opens. Pass `undefined` options
 * while the categories are still loading.
 */
export const useExcludedCategories = <TForm extends FieldValues>(
  control: Control<TForm> | undefined,
  setValue: UseFormSetValue<TForm> | undefined,
  options: CommonTransactionCategoryDto[] | undefined,
) => {
  const typedControl = control as unknown as
    Control<ExcludedCategoriesFormType> | undefined;
  const typedSetValue = setValue as unknown as
    UseFormSetValue<ExcludedCategoriesFormType> | undefined;

  const excludedCategoryIds = useWatch({
    control: typedControl,
    name: "excludedCategoryIds",
  });
  const excludedCategories = useWatch({
    control: typedControl,
    name: "excludedCategories",
  });

  useResolvedIds(
    options,
    excludedCategoryIds,
    excludedCategories,
    (resolved) => {
      typedSetValue?.("excludedCategories", resolved);
      typedSetValue?.(
        "excludedCategoryIds",
        resolved.map((item) => item.id),
      );
    },
  );
};
