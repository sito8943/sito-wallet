import { useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";

// @sito/dashboard-app
import { usePostDialog } from "@sito/dashboard-app";

// hooks
import {
  PurchaseProvidersQueryKeys,
  useCounterpartOffer,
  useMutationErrorHandler,
} from "hooks";
import type { CounterpartSeed } from "hooks";

// providers
import { useManager } from "providers";

// lib
import type { CommonPurchaseProviderDto } from "lib";

// utils
import {
  emptyPurchaseProviderForm,
  purchaseProviderFormToAddDto,
} from "../utils";

// types
import type {
  CreatePurchaseProviderMutationDto,
  PurchaseProviderFormType,
  UseAddPurchaseProviderDialogOptions,
} from "../types";

export function useAddPurchaseProviderDialog(
  options: UseAddPurchaseProviderDialogOptions = {},
) {
  const { t } = useTranslation();
  const handleMutationError = useMutationErrorHandler();
  const manager = useManager();
  const counterpart = useCounterpartOffer("subscriptionProvider");
  const pendingSeed = useRef<CounterpartSeed | null>(null);

  const { onCreated } = options;
  const { offer } = counterpart;
  const handleCreated = useCallback(
    async (provider: CommonPurchaseProviderDto) => {
      await onCreated?.(provider);
      const seed = pendingSeed.current;
      pendingSeed.current = null;
      if (seed) await offer({ ...seed, id: provider.id });
    },
    [offer, onCreated],
  );

  const dialog = usePostDialog<
    CreatePurchaseProviderMutationDto,
    CommonPurchaseProviderDto,
    PurchaseProviderFormType
  >({
    formToDto: purchaseProviderFormToAddDto,
    defaultValues: emptyPurchaseProviderForm,
    mutationFn: async ({ payload, file }) => {
      pendingSeed.current = {
        name: payload.name,
        photo: payload.photo ?? null,
        file,
      };
      const id = await manager.PurchaseProviders.insert(payload);
      if (file) return await manager.PurchaseProviders.updatePhoto(id, file);
      return {
        id,
        name: payload.name,
        photo: payload.photo ?? null,
        updatedAt: new Date(),
      };
    },
    onSuccess: handleCreated,
    onSuccessMessage: t("_pages:common.actions.add.successMessage"),
    title: t("_pages:purchaseProviders.forms.add"),
    onError: (error) =>
      handleMutationError(error, {
        uniqueKey: "_entities:purchaseProvider.name.unique",
        badRequest: { fallbackKey: "_accessibility:errors.500" },
      }),
    ...PurchaseProvidersQueryKeys.all(),
  });

  return { ...dialog, counterpartConfirm: counterpart.confirmDialog };
}
