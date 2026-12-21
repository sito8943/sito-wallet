import { useState } from "react";
import { fromLocal, removeFromLocal, toLocal } from "@sito/dashboard-app";

import { MonthSummaryPeriod } from "lib";

import { config } from "../../../../config";

type StoredCardStateType = { configKey: string; value: unknown };

const buildKey = (cardId: number, name: string) =>
  `${config.cardState}:${cardId}:${name}`;

const readCardState = <T>(
  storageKey: string,
  configKey: string,
  isValid: (value: unknown) => value is T,
): T | undefined => {
  const raw = fromLocal(storageKey, "object") as StoredCardStateType | null;
  if (!raw || typeof raw !== "object" || raw.configKey !== configKey)
    return undefined;
  return isValid(raw.value) ? raw.value : undefined;
};

/**
 * State of an in-card filter (month navigator, period chips, grouping) that
 * survives a reload. It is stored per card in the browser; it is dropped
 * when the card's saved config changes (`configKey`), so editing the config
 * always wins, like before. Only explicit user changes are written, so an
 * untouched card keeps following its config (e.g. "current month").
 */
export const usePersistedCardState = <T>(
  cardId: number,
  name: string,
  configKey: string,
  fallback: () => T,
  isValid: (value: unknown) => value is T,
): [T, (next: T) => void] => {
  const storageKey = buildKey(cardId, name);
  const [state, setState] = useState(() => ({
    configKey,
    value: readCardState(storageKey, configKey, isValid) ?? fallback(),
  }));

  let current = state;
  if (state.configKey !== configKey) {
    current = { configKey, value: fallback() };
    setState(current);
    removeFromLocal(storageKey);
  }

  const setValue = (next: T) => {
    setState({ configKey, value: next });
    toLocal(storageKey, { configKey, value: next });
  };

  return [current.value, setValue];
};

export const isMonthValue = (
  value: unknown,
): value is { year: number; month: number } =>
  !!value &&
  typeof value === "object" &&
  Number.isInteger((value as { year: unknown }).year) &&
  Number.isInteger((value as { month: unknown }).month) &&
  (value as { month: number }).month >= 1 &&
  (value as { month: number }).month <= 12;

export const isBooleanValue = (value: unknown): value is boolean =>
  typeof value === "boolean";

export const isPeriodValue = (value: unknown): value is MonthSummaryPeriod =>
  Object.values(MonthSummaryPeriod).includes(value as MonthSummaryPeriod);
