import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { useNotification } from "@sito/dashboard-app";
import { type ActionType } from "@sito/dashboard";

import { faLink } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { useMutationErrorHandler } from "../useMutationErrorHandler";
import type { LinkedRow } from "./useDeleteCounterpart";
import { useCounterpartLink } from "./useCounterpartLink";

export const CREATE_COUNTERPART_ACTION_ID = "create-counterpart";

interface CounterpartRecord extends LinkedRow {
  name: string;
  photo?: string | null;
  deletedAt?: Date | string | null;
}

/**
 * Row action "Create seller" (on a provider) or "Create provider" (on a
 * seller), only while it has no linked counterpart. Reuses an existing item
 * with the same name instead of duplicating it.
 */
export function useCounterpartAction<TRecord extends CounterpartRecord>(
  source: "provider" | "seller",
) {
  const { t } = useTranslation();
  const { showSuccessNotification } = useNotification();
  const handleMutationError = useMutationErrorHandler();
  const { link } = useCounterpartLink();

  const target = source === "provider" ? "seller" : "provider";

  const run = useCallback(
    async (record: TRecord) => {
      if (!link) return;
      try {
        const result = await link(target, {
          id: record.id,
          name: record.name,
          photo: record.photo ?? null,
          file: null,
        });
        showSuccessNotification({
          message: result.created
            ? t("_pages:counterpartAction.created")
            : t("_pages:counterpartAction.linkedExisting", {
                name: record.name,
              }),
        });
      } catch (error) {
        handleMutationError(error, {
          uniqueKey:
            target === "seller"
              ? "_entities:purchaseProvider.name.unique"
              : "_entities:subscriptionProvider.name.unique",
          badRequest: { fallbackKey: "_accessibility:errors.500" },
        });
      }
    },
    [handleMutationError, link, showSuccessNotification, t, target],
  );

  const action = useCallback(
    (record: TRecord): ActionType<TRecord> => {
      const linked =
        source === "provider"
          ? !!record.purchaseProviderId
          : !!record.subscriptionProviderId;
      const label = t(
        source === "provider"
          ? "_pages:counterpartAction.createSeller"
          : "_pages:counterpartAction.createProvider",
      );
      return {
        id: CREATE_COUNTERPART_ACTION_ID,
        hidden: linked || !!record.deletedAt || !link,
        disabled: !link,
        icon: <FontAwesomeIcon icon={faLink} />,
        tooltip: label,
        onClick: () => void run(record),
      };
    },
    [link, run, source, t],
  );

  return { action };
}
