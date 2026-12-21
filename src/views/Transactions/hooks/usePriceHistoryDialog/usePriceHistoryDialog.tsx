import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { faTags } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

// providers
import { useFeatureFlags } from "providers";

// types
import type { CatalogRowDto } from "components";
import type {
  PriceHistoryDialogStateType,
  PriceHistoryMode,
  UsePriceHistoryDialogReturnType,
} from "./types";

import { PRICE_HISTORY_ACTION_ID } from "./constants";

/**
 * "Prices" action of a product or seller card plus the props of the
 * `PriceHistoryDialog` it opens.
 */
export function usePriceHistoryDialog(
  mode: PriceHistoryMode,
): UsePriceHistoryDialogReturnType {
  const { t } = useTranslation();
  const { isFeatureEnabled } = useFeatureFlags();
  const transactionsEnabled = isFeatureEnabled("transactionsEnabled");

  const [state, setState] = useState<PriceHistoryDialogStateType>({
    open: false,
    targetId: null,
    title: "",
  });

  const onClose = useCallback(
    () => setState((current) => ({ ...current, open: false })),
    [],
  );

  const action = useCallback(
    (record: CatalogRowDto) => ({
      id: PRICE_HISTORY_ACTION_ID,
      // Nothing to list until the entry is in some transaction.
      hidden: !transactionsEnabled || !record.transactionCount,
      disabled: !transactionsEnabled,
      icon: <FontAwesomeIcon icon={faTags} />,
      tooltip: t("_pages:transactions.priceHistory.action"),
      onClick: () =>
        setState({
          open: true,
          targetId: record.id,
          title: t("_pages:transactions.priceHistory.title", {
            name: record.name,
          }),
        }),
    }),
    [t, transactionsEnabled],
  );

  return { action, dialog: { ...state, mode, onClose } };
}
