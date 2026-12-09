import { useCallback, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";

import { usePostDialog } from "@sito/dashboard-app";

import {
  SubscriptionProvidersQueryKeys,
  useCounterpartOffer,
  useMutationErrorHandler,
} from "hooks";
import type { CounterpartSeed } from "hooks";
import { useManager } from "providers";

import type { CommonSubscriptionProviderDto } from "lib";

import {
  emptyAddSubscriptionProviderForm,
  getProviderId,
  subscriptionProviderFormToCreateDto,
} from "../utils";
import type {
  CreateSubscriptionProviderMutationDto,
  SubscriptionProviderFormType,
  UseAddSubscriptionProviderDialogOptions,
} from "../types";

export function useAddSubscriptionProviderDialog(
  options: UseAddSubscriptionProviderDialogOptions = {},
) {
  const { t } = useTranslation();
  const handleMutationError = useMutationErrorHandler();

  const counterpart = useCounterpartOffer("purchaseProvider");
  const pendingSeed = useRef<CounterpartSeed | null>(null);

  const manager = useManager();
  const subscriptionProvidersClient =
    "SubscriptionProviders" in manager ? manager.SubscriptionProviders : null;

  const queryKey = useMemo(
    () => SubscriptionProvidersQueryKeys.all().queryKey,
    [],
  );

  const { onCreated } = options;
  const { offer } = counterpart;
  const handleCreated = useCallback(
    async (provider: CommonSubscriptionProviderDto) => {
      await onCreated?.(provider);
      const seed = pendingSeed.current;
      pendingSeed.current = null;
      if (seed) await offer({ ...seed, id: provider.id });
    },
    [offer, onCreated],
  );

  const { handleSubmit, ...rest } = usePostDialog<
    CreateSubscriptionProviderMutationDto,
    CommonSubscriptionProviderDto,
    SubscriptionProviderFormType
  >({
    formToDto: subscriptionProviderFormToCreateDto,
    defaultValues: emptyAddSubscriptionProviderForm,
    mutationFn: async ({ payload, file }) => {
      if (!subscriptionProvidersClient) {
        throw new Error("subscriptions.featureDisabled");
      }

      pendingSeed.current = {
        name: payload.name,
        photo: payload.photo ?? null,
        file,
      };
      const created = await subscriptionProvidersClient.insert(payload);
      const providerId = getProviderId(created);
      if (!providerId) {
        throw new Error("subscriptionProvider.idNotReturned");
      }

      if (file) {
        await subscriptionProvidersClient.updatePhoto(providerId, file);
      }

      const createdProvider =
        await subscriptionProvidersClient.getById(providerId);
      return {
        id: createdProvider.id,
        name: createdProvider.name,
        photo: createdProvider.photo ?? null,
        updatedAt: createdProvider.updatedAt,
      };
    },
    onSuccess: handleCreated,
    onSuccessMessage: t("_pages:common.actions.add.successMessage"),
    title: t("_pages:subscriptionProviders.forms.add"),
    onError: (error) =>
      handleMutationError(error, {
        uniqueKey: "_entities:subscriptionProvider.name.unique",
        badRequest: { fallbackKey: "_accessibility:errors.500" },
      }),
    queryKey,
  });

  return {
    handleSubmit,
    counterpartConfirm: counterpart.confirmDialog,
    ...rest,
  };
}
