import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";

// @sito/dashboard-app
import type { ActionType } from "@sito/dashboard-app";
import {
  useEditAction,
  usePutDialog,
  useNotification,
} from "@sito/dashboard-app";

// providers
import { useManager } from "providers";

// hooks
import {
  AccountsQueryKeys,
  useInvalidateCatalogs,
  TransactionsQueryKeys,
} from "hooks";

// utils
import { dtoToForm, emptyTransaction, formToDto } from "../utils";

// lib
import type { UpdateTransactionDto, TransactionDto } from "lib";

// types
import type {
  TransactionFormType,
  UseEditTransactionPropsType,
  UseEditTransactionReturnType,
} from "../types";

export function useEditTransaction(
  props: UseEditTransactionPropsType = {},
): UseEditTransactionReturnType {
  const { onSuccess } = props;
  const { t } = useTranslation();

  const manager = useManager();
  const queryClient = useQueryClient();
  const invalidateCatalogs = useInvalidateCatalogs();
  const { showErrorNotification } = useNotification();

  const { openDialog: onClick, ...rest } = usePutDialog<
    TransactionDto,
    UpdateTransactionDto,
    TransactionDto,
    TransactionFormType
  >({
    formToDto,
    dtoToForm,
    defaultValues: emptyTransaction(),
    getFunction: (id) => manager.Transactions.getById(id),
    mutationFn: (data) => manager.Transactions.update(data),
    onSuccessMessage: t("_pages:common.actions.add.successMessage"),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ ...AccountsQueryKeys.all() }),
        // New products/providers and clones of shared catalog items.
        invalidateCatalogs(),
        queryClient.invalidateQueries({
          queryKey: [...TransactionsQueryKeys.all().queryKey, "weekly"],
        }),
        queryClient.invalidateQueries({
          queryKey: [...TransactionsQueryKeys.all().queryKey, "groupedByType"],
        }),
        queryClient.invalidateQueries({
          queryKey: [...TransactionsQueryKeys.all().queryKey, "typeResume"],
        }),
        queryClient.invalidateQueries({
          queryKey: [
            ...TransactionsQueryKeys.all().queryKey,
            "typeResumeBatch",
          ],
        }),
      ]);
      await onSuccess?.();
    },
    title: t("_pages:transactions.forms.edit"),
    onError: (error) => {
      showErrorNotification({
        message: error.message || t("_accessibility:errors.500"),
      });
    },
    ...TransactionsQueryKeys.all(),
  });

  const { action: baseAction } = useEditAction<TransactionDto>({ onClick });

  // Table rows come from the list endpoint, which returns the same
  // TransactionDto as getById: seed the dialog instead of refetching.
  const action = useCallback(
    (record: TransactionDto): ActionType<TransactionDto> => ({
      ...baseAction(record),
      onClick: () => onClick({ id: record.id, entity: record }),
    }),
    [baseAction, onClick],
  );

  return {
    action,
    openDialog: onClick,
    ...rest,
  };
}
