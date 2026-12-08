import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

// @sito/dashboard-app
import { useAuth } from "@sito/dashboard-app";

// hooks
import { DashboardsQueryKeys } from "hooks";

// providers
import { useManager } from "providers";

// lib
import type { DashboardDto } from "lib";

type DashboardListCache = { items: DashboardDto[] } | undefined;

/**
 * User ids already auto-defaulted in this page session. Module-level so a
 * StrictMode remount or a re-render can never fire a second request; the
 * server also only seeds once, this just avoids the extra round trip.
 */
const autoDefaultedUsers = new Set<number>();

/** Test helper: forget the per-session guard. */
export const resetAutoDefaultGuard = () => autoDefaultedUsers.clear();

type UseDefaultDashboardOptionsType = {
  /** True once the cards query resolved with zero cards and no error. */
  isEmpty: boolean;
};

/**
 * Seeds the default card list. `isEmpty` triggers a single automatic
 * `default()` per session (online, signed-in); `applyDefault` is the manual
 * "use the app layout" action and sends `force=true`.
 */
export const useDefaultDashboard = ({
  isEmpty,
}: UseDefaultDashboardOptionsType) => {
  const manager = useManager();
  const queryClient = useQueryClient();
  const { account } = useAuth();
  const userId = account?.id;
  const [isApplying, setIsApplying] = useState(false);

  const store = useCallback(
    async (force: boolean) => {
      const items = await manager.Dashboard.default(force);
      queryClient.setQueryData<DashboardListCache>(
        DashboardsQueryKeys.list().queryKey,
        (old) => (old ? { ...old, items } : old),
      );
      await queryClient.invalidateQueries({
        ...DashboardsQueryKeys.all(),
      });
    },
    [manager, queryClient],
  );

  useEffect(() => {
    if (!isEmpty || !userId) return;
    if (typeof navigator !== "undefined" && !navigator.onLine) return;
    if (autoDefaultedUsers.has(userId)) return;

    autoDefaultedUsers.add(userId);
    store(false).catch((err) => console.error(err));
  }, [isEmpty, store, userId]);

  const applyDefault = useCallback(async () => {
    setIsApplying(true);
    try {
      await store(true);
    } finally {
      setIsApplying(false);
    }
  }, [store]);

  return { applyDefault, isApplying };
};
