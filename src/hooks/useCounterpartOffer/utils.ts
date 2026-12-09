import type { CounterpartCandidate } from "./types";

const normalize = (value: string): string => value.trim().toLowerCase();

/**
 * True when the user already has an item (not another user's public one)
 * with that name, ignoring case: the offer would only create a duplicate.
 */
export const hasCounterpartWithName = (
  items: CounterpartCandidate[],
  name: string,
): boolean => {
  const wanted = normalize(name);
  return items.some((item) => !item.shared && normalize(item.name) === wanted);
};
