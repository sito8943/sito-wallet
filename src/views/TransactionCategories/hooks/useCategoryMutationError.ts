import { useCallback } from "react";
import { useTranslation } from "react-i18next";

// @sito/dashboard-app
import { isHttpError, useNotification } from "@sito/dashboard-app";

// hooks
import { useMutationErrorHandler } from "hooks";

// utils
import { isCodeConflictMessage } from "../utils";

/**
 * Category create/edit errors: a repeated code (409) and a rejected grouping
 * (400: wrong group, kind or target) get their own message; anything else
 * goes through the shared handler (409 = name in use).
 */
export function useCategoryMutationError() {
  const { t } = useTranslation();
  const { showErrorNotification } = useNotification();
  const handleMutationError = useMutationErrorHandler();

  return useCallback(
    (error: unknown) => {
      if (isHttpError(error)) {
        if (error.status === 409 && isCodeConflictMessage(error.message)) {
          showErrorNotification({
            message: t("_entities:transactionCategory.code.unique"),
          });
          return;
        }
        if (error.status === 400) {
          showErrorNotification({
            message: t("_entities:transactionCategory.grouping.invalid"),
          });
          return;
        }
      }
      handleMutationError(error, {
        uniqueKey: "_entities:transactionCategory.name.unique",
      });
    },
    [handleMutationError, showErrorNotification, t],
  );
}
