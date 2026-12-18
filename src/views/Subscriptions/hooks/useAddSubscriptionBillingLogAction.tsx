import { useCallback } from "react";

// @sito/dashboard
import type { ActionType } from "@sito/dashboard";
import { useTranslation } from "@sito/dashboard";

// icons
import { faFileInvoice } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

// lib
import type { SubscriptionDto } from "lib";

// types
import { SubscriptionAction } from "../types";
import type { UseAddSubscriptionBillingLogActionProps } from "./types";

// utils
import { toSubscriptionStatus } from "../utils";

export function useAddSubscriptionBillingLogAction(
  props: UseAddSubscriptionBillingLogActionProps,
) {
  const { t } = useTranslation();
  const { hidden = false, onClick } = props;

  const action = useCallback(
    (record: SubscriptionDto): ActionType<SubscriptionDto> => {
      const status = toSubscriptionStatus(record.status);
      const isCanceled = status === "CANCELED";

      return {
        id: SubscriptionAction.AddBillingLog,
        hidden: hidden || !!record.deletedAt,
        disabled: !!record.deletedAt || isCanceled,
        icon: <FontAwesomeIcon icon={faFileInvoice} />,
        tooltip: isCanceled
          ? t("_pages:subscriptions.actions.billingLog.disabled")
          : t("_pages:subscriptions.actions.billingLog.text"),
        onClick: () => onClick(record),
      };
    },
    [hidden, onClick, t],
  );

  return {
    action,
  };
}
