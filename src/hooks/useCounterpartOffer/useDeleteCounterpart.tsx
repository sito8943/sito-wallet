import { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQueryClient } from "@tanstack/react-query";

import {
  useDialog,
  useNotification,
  type ConfirmationDialogPropsType,
} from "@sito/dashboard-app";

import { PurchaseProvidersQueryKeys } from "../queries/queryKeys/purchaseProvidersQueryKeys";
import { SubscriptionProvidersQueryKeys } from "../queries/queryKeys/subscriptionProvidersQueryKeys";
import { useMutationErrorHandler } from "../useMutationErrorHandler";
import { useCounterpartLink } from "./useCounterpartLink";

/** Row of the list being deleted, with its link to the counterpart. */
export interface LinkedRow {
  id: number;
  /** Provider rows: linked seller. */
  purchaseProviderId?: number | null;
  /** Seller rows: linked provider. */
  subscriptionProviderId?: number | null;
}

/** Ids of the counterparts linked to the rows being deleted. */
export const getLinkedIds = (
  source: "provider" | "seller",
  ids: number | number[],
  rows: LinkedRow[],
): number[] => {
  const wanted = new Set(Array.isArray(ids) ? ids : [ids]);
  const linked = rows
    .filter((row) => wanted.has(row.id))
    .map((row) =>
      source === "provider"
        ? row.purchaseProviderId
        : row.subscriptionProviderId,
    )
    .filter((id): id is number => typeof id === "number" && id > 0);
  return [...new Set(linked)];
};

const formatNames = (names: string[]): string =>
  names.map((name) => `«${name}»`).join(", ");

/**
 * After deleting providers (or sellers) that were linked to a counterpart
 * that is still active, asks once whether to delete the counterparts too.
 * Call `remember` from the delete mutation and `afterDelete` on success.
 */
export function useDeleteCounterpart(source: "provider" | "seller") {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const confirm = useDialog();
  const { showSuccessNotification } = useNotification();
  const handleMutationError = useMutationErrorHandler();
  const { clients, loadCounterparts } = useCounterpartLink();

  const target = source === "provider" ? "seller" : "provider";
  const linkedIds = useRef<number[]>([]);
  const [pending, setPending] = useState<{ id: number; name: string }[]>([]);

  const remember = useCallback(
    (ids: number | number[], rows: LinkedRow[]) => {
      linkedIds.current = getLinkedIds(source, ids, rows);
    },
    [source],
  );

  const afterDelete = useCallback(async () => {
    const wanted = linkedIds.current;
    linkedIds.current = [];
    if (!wanted.length || !clients) return;

    try {
      const active = (await loadCounterparts(target)).filter((item) =>
        wanted.includes(item.id),
      );
      if (!active.length) return;
      setPending(active.map(({ id, name }) => ({ id, name })));
      confirm.handleOpen();
    } catch {
      // Can't tell whether the counterpart is still active: don't ask.
    }
  }, [clients, confirm, loadCounterparts, target]);

  const deleteCounterparts = useCallback(async () => {
    if (!clients || !pending.length) return;
    const ids = pending.map((item) => item.id);
    try {
      await (
        target === "seller" ? clients.seller : clients.provider
      ).softDelete(ids);
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: PurchaseProvidersQueryKeys.all().queryKey,
        }),
        queryClient.invalidateQueries({
          queryKey: SubscriptionProvidersQueryKeys.all().queryKey,
        }),
      ]);
      showSuccessNotification({
        message: t("_pages:counterpartDelete.deleted"),
      });
    } catch (error) {
      handleMutationError(error);
    }
  }, [
    clients,
    handleMutationError,
    pending,
    queryClient,
    showSuccessNotification,
    t,
    target,
  ]);

  const names = formatNames(pending.map((item) => item.name));
  const count = pending.length > 1 ? "multiple" : "single";

  const confirmDialog: ConfirmationDialogPropsType = {
    open: confirm.open,
    title: t(`_pages:counterpartDelete.${source}.title`),
    children: (
      <p>{t(`_pages:counterpartDelete.${source}.${count}`, { names })}</p>
    ),
    handleClose: () => confirm.handleClose(),
    handleSubmit: () => {
      confirm.handleClose();
      void deleteCounterparts();
    },
  };

  return { remember, afterDelete, confirmDialog };
}
