import { useCallback, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { useManager } from "providers";

import {
  defaultSubscriptionProvidersListFilters,
  normalizeCommonFilters,
} from "lib";

import { PurchaseProvidersQueryKeys } from "../queries/queryKeys/purchaseProvidersQueryKeys";
import { SubscriptionProvidersQueryKeys } from "../queries/queryKeys/subscriptionProvidersQueryKeys";
import type { CounterpartClients, CounterpartSource } from "./counterpart";
import { ensureCounterpart } from "./counterpart";

/**
 * Creates (or reuses) the counterpart of a provider/seller and links both,
 * then refreshes every provider and seller query. Null `link` when the
 * subscriptions module is unavailable.
 */
export function useCounterpartLink() {
  const manager = useManager();
  const queryClient = useQueryClient();

  const clients = useMemo<CounterpartClients | null>(() => {
    if (!("SubscriptionProviders" in manager)) return null;
    return {
      seller: manager.PurchaseProviders,
      provider: manager.SubscriptionProviders,
      providerFilters: normalizeCommonFilters(
        defaultSubscriptionProvidersListFilters,
      ),
    };
  }, [manager]);

  const link = useCallback(
    async (target: "seller" | "provider", source: CounterpartSource) => {
      if (!clients) throw new Error("subscriptions.featureDisabled");
      const result = await ensureCounterpart(target, source, clients);
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: PurchaseProvidersQueryKeys.all().queryKey,
        }),
        queryClient.invalidateQueries({
          queryKey: SubscriptionProvidersQueryKeys.all().queryKey,
        }),
      ]);
      return result;
    },
    [clients, queryClient],
  );

  /** Fresh own (non deleted) sellers or providers, other users' excluded. */
  const loadCounterparts = useCallback(
    async (kind: "seller" | "provider") => {
      if (!clients) return [];
      const items =
        kind === "seller"
          ? await queryClient.fetchQuery({
              ...PurchaseProvidersQueryKeys.common(),
              queryFn: () => clients.seller.commonGet({}),
              staleTime: 0,
            })
          : await queryClient.fetchQuery({
              ...SubscriptionProvidersQueryKeys.common(false),
              queryFn: () =>
                clients.provider.commonGet(clients.providerFilters),
              staleTime: 0,
            });
      return items.filter((item) => !item.shared);
    },
    [clients, queryClient],
  );

  return { link: clients ? link : null, loadCounterparts, clients };
}
