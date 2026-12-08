import type { CardConfigOverrideType } from "./types";

export const resolveCardConfig = (
  config: string | null | undefined,
  configOverride: CardConfigOverrideType | null,
) => {
  if (!configOverride) return config;
  return config === configOverride.baseConfig
    ? configOverride.savedConfig
    : config;
};

/**
 * Reads a card's stored JSON config and maps it to its form values. A
 * malformed config is logged and the card silently falls back to its
 * defaults instead of breaking the dashboard.
 */
export const parseCardConfig = <TStored, TForm>(
  cfg: string | null | undefined,
  fallback: TForm,
  toForm: (stored: TStored) => TForm,
): TForm => {
  try {
    return toForm((cfg ? JSON.parse(cfg) : {}) as TStored);
  } catch (err) {
    console.error(err);
    return fallback;
  }
};

const parseConfigObject = (
  cfg: string | null | undefined,
): Record<string, unknown> | null => {
  if (!cfg) return null;
  try {
    const parsed: unknown = JSON.parse(cfg);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
};

/**
 * Merges a card's freshly built config into the stored one so keys this
 * client does not know (written by Android or a newer web) survive a save.
 *
 * `ownedKeys` lists every key this card reads or writes, including legacy
 * ones it migrates away from. Owned keys are taken from `next` only: an
 * owned key missing there was cleared on purpose (e.g. an empty optional
 * filter) or is legacy, so the stored value is dropped. Any other stored key
 * is kept untouched. Without `ownedKeys`, only the keys in `next` are
 * overwritten.
 */
export const mergeCardConfig = (
  stored: string | null | undefined,
  next: string,
  ownedKeys?: readonly string[],
): string => {
  const nextObject = parseConfigObject(next);
  const storedObject = parseConfigObject(stored);
  if (!nextObject || !storedObject) return next;

  const owned = new Set(ownedKeys ?? Object.keys(nextObject));
  const preserved = Object.fromEntries(
    Object.entries(storedObject).filter(([key]) => !owned.has(key)),
  );

  return JSON.stringify({ ...preserved, ...nextObject });
};
