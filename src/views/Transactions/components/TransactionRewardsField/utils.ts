// lib
import { TransactionType } from "lib";

import type { RewardsEligibilityContext } from "./types";

/**
 * Whether the transaction in the form earns card points; mirrors the backend:
 * a spend, on/after the start date, in no excluded category or group. Only
 * some automatic categories earn, so for those the saved points decide.
 */
export const earnsRewards = ({
  rule,
  categories,
  date,
  savedPoints,
}: RewardsEligibilityContext): boolean => {
  if (!rule || !categories?.length) return false;
  if (categories.some(({ type }) => type !== TransactionType.Out)) return false;
  if (rule.startDate && (!date || date.slice(0, 10) < rule.startDate))
    return false;

  const excluded = rule.excludedCategoryIds ?? [];
  if (
    categories.some(
      ({ id, parentId }) =>
        excluded.includes(id) || (!!parentId && excluded.includes(parentId)),
    )
  )
    return false;

  if (categories.some(({ auto }) => auto))
    return savedPoints !== null && savedPoints !== undefined;
  return true;
};
