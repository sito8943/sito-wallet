import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { PurchaseProvidersQueryKeys, getCreatedId } from "hooks";
import { useManager } from "providers";

/**
 * Creates the seller typed in the linked seller picker (name only) and
 * returns its id, refreshing the seller queries so pickers pick it up.
 */
export function useCreateLinkedSeller() {
  const manager = useManager();
  const queryClient = useQueryClient();

  return useCallback(
    async (name: string): Promise<number> => {
      if (!("PurchaseProviders" in manager)) {
        throw new Error("subscriptions.featureDisabled");
      }
      const id = getCreatedId(await manager.PurchaseProviders.insert({ name }));
      if (id === null) throw new Error("purchaseProvider.idNotReturned");
      await queryClient.invalidateQueries({
        queryKey: PurchaseProvidersQueryKeys.all().queryKey,
      });
      return id;
    },
    [manager, queryClient],
  );
}
