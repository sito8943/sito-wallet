import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";

// @sito/dashboard-app
import { usePutDialog } from "@sito/dashboard-app";

// providers
import { useManager } from "providers";

// hooks
import { TransactionCategoriesQueryKeys, TransactionsQueryKeys } from "hooks";
import { useCategoryMutationError } from "./useCategoryMutationError";

// utils
import { dtoToForm, emptyTransactionCategory, formToDto } from "../utils";

// types
import type { TransactionCategoryFormType } from "../types";

// lib
import type { UpdateTransactionCategoryDto, TransactionCategoryDto } from "lib";

export function useEditTransactionCategoryDialog() {
  const { t } = useTranslation();
  const handleMutationError = useCategoryMutationError();
  const queryClient = useQueryClient();

  const manager = useManager();

  return usePutDialog<
    TransactionCategoryDto,
    UpdateTransactionCategoryDto,
    TransactionCategoryDto,
    TransactionCategoryFormType
  >({
    formToDto,
    dtoToForm,
    defaultValues: emptyTransactionCategory,
    getFunction: (id: number) => manager.TransactionCategories.getById(id),
    mutationFn: (data) => manager.TransactionCategories.update(data),
    onSuccessMessage: t("_pages:common.actions.edit.successMessage"),
    title: t("_pages:transactionCategories.forms.edit"),
    onError: handleMutationError,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ ...TransactionsQueryKeys.all() });
    },
    ...TransactionCategoriesQueryKeys.all(),
  });
}
