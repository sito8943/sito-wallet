import { useTranslation } from "react-i18next";

// @sito/dashboard-app
import { usePostDialog } from "@sito/dashboard-app";

// providers
import { useManager } from "providers";

// hooks
import { TransactionCategoriesQueryKeys } from "hooks";
import { useCategoryMutationError } from "./useCategoryMutationError";

// utils
import { addEmptyTransactionCategory, formToDto } from "../utils";

// types
import type { TransactionCategoryFormType } from "../types";

// lib
import type { AddTransactionCategoryDto, TransactionCategoryDto } from "lib";

export type UseAddTransactionCategoryOptions = {
  /** Called with the saved category (fetched again, the POST only returns its id). */
  onCreated?: (category: TransactionCategoryDto) => void;
};

export function useAddTransactionCategoryDialog(
  options: UseAddTransactionCategoryOptions = {},
) {
  const { onCreated } = options;
  const { t } = useTranslation();
  const handleMutationError = useCategoryMutationError();

  const manager = useManager();

  const { handleSubmit, ...rest } = usePostDialog<
    AddTransactionCategoryDto,
    TransactionCategoryDto,
    TransactionCategoryFormType
  >({
    formToDto,
    defaultValues: addEmptyTransactionCategory,
    mutationFn: async (data) => {
      const created = await manager.TransactionCategories.insert(data);
      if (!onCreated) return created;

      const id = Number(
        typeof created === "object" && created !== null
          ? (created as { id?: unknown }).id
          : created,
      );
      if (!Number.isFinite(id) || id <= 0)
        throw new Error("transactionCategory.idNotReturned");

      return manager.TransactionCategories.getById(id);
    },
    onSuccess: onCreated,
    onSuccessMessage: t("_pages:common.actions.add.successMessage"),
    title: t("_pages:transactionCategories.forms.add"),
    onError: handleMutationError,
    ...TransactionCategoriesQueryKeys.all(),
  });

  return {
    handleSubmit,
    ...rest,
  };
}
