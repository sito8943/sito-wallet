import { useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";

import {
  useDialog,
  useNotification,
  type ConfirmationDialogPropsType,
} from "@sito/dashboard-app";

import { useManager } from "providers";

import {
  defaultSubscriptionProvidersListFilters,
  normalizeCommonFilters,
} from "lib";
import type { FilterSubscriptionProviderDto } from "lib";

import { PurchaseProvidersQueryKeys } from "../queries/queryKeys/purchaseProvidersQueryKeys";
import { SubscriptionProvidersQueryKeys } from "../queries/queryKeys/subscriptionProvidersQueryKeys";
import { useMutationErrorHandler } from "../useMutationErrorHandler";
import type { CounterpartSeed, CounterpartTarget } from "./types";
import { hasCounterpartWithName } from "./utils";

const getCreatedId = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "object" && value !== null) {
    const id = Number((value as { id?: unknown }).id);
    if (Number.isFinite(id)) return id;
  }
  return null;
};

/**
 * After a subscription provider (or a seller) is created, offers to create
 * the matching seller (or provider) with the same name and photo, unless the
 * user already has one with that name. The counterpart is created straight
 * through its client, so it never triggers another offer.
 */
export function useCounterpartOffer(target: CounterpartTarget) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const manager = useManager();
  const confirm = useDialog();
  const { showSuccessNotification } = useNotification();
  const handleMutationError = useMutationErrorHandler();
  const seed = useRef<CounterpartSeed | null>(null);

  const subscriptionProvidersClient =
    "SubscriptionProviders" in manager ? manager.SubscriptionProviders : null;
  const isSeller = target === "purchaseProvider";
  const queryKey = isSeller
    ? PurchaseProvidersQueryKeys.all().queryKey
    : SubscriptionProvidersQueryKeys.all().queryKey;

  const loadExisting = useCallback(async () => {
    if (isSeller) {
      return await queryClient.fetchQuery({
        ...PurchaseProvidersQueryKeys.common(),
        queryFn: () => manager.PurchaseProviders.commonGet({}),
        staleTime: 0,
      });
    }
    return await queryClient.fetchQuery({
      ...SubscriptionProvidersQueryKeys.common(false),
      queryFn: () =>
        subscriptionProvidersClient!.commonGet(
          normalizeCommonFilters(
            defaultSubscriptionProvidersListFilters,
          ) as FilterSubscriptionProviderDto,
        ),
      staleTime: 0,
    });
  }, [isSeller, manager, queryClient, subscriptionProvidersClient]);

  const offer = useCallback(
    async (created: CounterpartSeed) => {
      if (!isSeller && !subscriptionProvidersClient) return;
      try {
        const existing = await loadExisting();
        if (hasCounterpartWithName(existing, created.name)) return;
      } catch {
        // Can't tell whether it exists: better not to ask.
        return;
      }
      seed.current = created;
      confirm.handleOpen();
    },
    [confirm, isSeller, loadExisting, subscriptionProvidersClient],
  );

  const create = useCallback(async () => {
    const current = seed.current;
    seed.current = null;
    if (!current) return;

    const payload = { name: current.name, photo: current.photo };
    try {
      if (isSeller) {
        const id = await manager.PurchaseProviders.insert(payload);
        if (current.file) {
          await manager.PurchaseProviders.updatePhoto(id, current.file);
        }
      } else if (subscriptionProvidersClient) {
        const created = await subscriptionProvidersClient.insert({
          ...payload,
          description: null,
          website: null,
        });
        const id = getCreatedId(created);
        if (id && current.file) {
          await subscriptionProvidersClient.updatePhoto(id, current.file);
        }
      }
      await queryClient.invalidateQueries({ queryKey });
      showSuccessNotification({
        message: t("_pages:counterpartOffer.created"),
      });
    } catch (error) {
      handleMutationError(error, {
        uniqueKey: isSeller
          ? "_entities:purchaseProvider.name.unique"
          : "_entities:subscriptionProvider.name.unique",
        badRequest: { fallbackKey: "_accessibility:errors.500" },
      });
    }
  }, [
    handleMutationError,
    isSeller,
    manager,
    queryClient,
    queryKey,
    showSuccessNotification,
    subscriptionProvidersClient,
    t,
  ]);

  const confirmDialog: ConfirmationDialogPropsType = {
    open: confirm.open,
    title: t(
      isSeller
        ? "_pages:counterpartOffer.seller.title"
        : "_pages:counterpartOffer.provider.title",
    ),
    children: (
      <p>
        {t(
          isSeller
            ? "_pages:counterpartOffer.seller.body"
            : "_pages:counterpartOffer.provider.body",
        )}
      </p>
    ),
    handleClose: () => {
      seed.current = null;
      confirm.handleClose();
    },
    handleSubmit: () => {
      confirm.handleClose();
      void create();
    },
  };

  return { offer, confirmDialog };
}
