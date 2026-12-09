import { useMemo } from "react";

// hooks
import { useMyProfile } from "hooks";
import { useTransactionCategoriesCommon } from "../../../../hooks/queries/useTransactionCategoriesCommon";

// utils
import { toTypeResumeBatchRequestItem } from "../../components/Cards/TypeResume/utils";
import { resolvePredictionConfig } from "./utils";

// constants
import { PREDICTION_QUICK_ACTION_ID } from "./constants";

/**
 * Filters of Home's prediction (saved in the profile) and the item it adds to
 * the dashboard's type-resume batch, so its status costs no extra request.
 */
export const useHomePrediction = (enabled: boolean) => {
  const profile = useMyProfile();
  const storedConfig = profile.data?.predictionConfig;
  const categories = useTransactionCategoriesCommon();

  const config = useMemo(
    () =>
      enabled && profile.isSuccess
        ? resolvePredictionConfig(storedConfig, categories.data)
        : null,
    [categories.data, enabled, profile.isSuccess, storedConfig],
  );

  const batchItem = useMemo(
    () =>
      config
        ? toTypeResumeBatchRequestItem(PREDICTION_QUICK_ACTION_ID, config)
        : null,
    [config],
  );

  return { config, batchItem };
};
