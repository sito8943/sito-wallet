import { useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";

import {
  useDialog,
  useNotification,
  type ConfirmationDialogPropsType,
} from "@sito/dashboard-app";

import { useMutationErrorHandler } from "../useMutationErrorHandler";
import type { CounterpartSource } from "./counterpart";
import type { CounterpartTarget } from "./types";
import { useCounterpartLink } from "./useCounterpartLink";
import { hasCounterpartWithName } from "./utils";

/**
 * After a subscription provider (or a seller) is created, offers to create
 * the matching seller (or provider) with the same name and photo, linked to
 * it, unless the user already has one with that name. The counterpart is
 * created straight through its client, so it never triggers another offer.
 */
export function useCounterpartOffer(target: CounterpartTarget) {
  const { t } = useTranslation();
  const confirm = useDialog();
  const { showSuccessNotification } = useNotification();
  const handleMutationError = useMutationErrorHandler();
  const { link, loadCounterparts } = useCounterpartLink();
  const seed = useRef<CounterpartSource | null>(null);

  const isSeller = target === "purchaseProvider";

  const offer = useCallback(
    async (created: CounterpartSource) => {
      if (!link) return;
      try {
        const existing = await loadCounterparts(
          isSeller ? "seller" : "provider",
        );
        if (hasCounterpartWithName(existing, created.name)) return;
      } catch {
        // Can't tell whether it exists: better not to ask.
        return;
      }
      seed.current = created;
      confirm.handleOpen();
    },
    [confirm, isSeller, link, loadCounterparts],
  );

  const create = useCallback(async () => {
    const current = seed.current;
    seed.current = null;
    if (!current || !link) return;

    try {
      await link(isSeller ? "seller" : "provider", current);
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
  }, [handleMutationError, isSeller, link, showSuccessNotification, t]);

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
