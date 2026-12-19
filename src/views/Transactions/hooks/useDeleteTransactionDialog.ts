import { useQueryClient } from "@tanstack/react-query";

// @sito/dashboard-app
import { useDeleteDialog } from "@sito/dashboard-app";

// hooks
import {
  AccountsQueryKeys,
  ProductsQueryKeys,
  PurchaseProvidersQueryKeys,
  TransactionsQueryKeys,
} from "hooks";

// providers
import { useManager } from "providers";

/**
 * Soft-delete confirmation for transactions. Shared by the Transactions view
 * and every list that offers "Delete" (context menu), so all of them refresh
 * the same queries. Home cards and dialogs read keys under
 * `TransactionsQueryKeys.all()`, which the dialog itself invalidates.
 */
export function useDeleteTransactionDialog() {
  const manager = useManager();
  const queryClient = useQueryClient();

  return useDeleteDialog({
    mutationFn: (data) => manager.Transactions.softDelete(data),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ ...AccountsQueryKeys.all() }),
        // Products and sellers carry a transaction count.
        queryClient.invalidateQueries({ ...ProductsQueryKeys.all() }),
        queryClient.invalidateQueries({ ...PurchaseProvidersQueryKeys.all() }),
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
    },
    ...TransactionsQueryKeys.all(),
  });
}
