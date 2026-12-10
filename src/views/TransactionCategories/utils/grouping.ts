import type { CommonTransactionCategoryDto } from "lib";

/**
 * Spanish collator with tertiary strength: "Ñ" sorts between "N" and "O" but
 * stays a different code from "N" (the backend column is accent sensitive).
 * Same order as the Android app (`CategoryOrder.kt`).
 */
const SPANISH = new Intl.Collator("es", { sensitivity: "variant" });

/** By code, then by name; categories without a code go last. */
export const byCodeThenName = (
  left: Pick<CommonTransactionCategoryDto, "code" | "name">,
  right: Pick<CommonTransactionCategoryDto, "code" | "name">,
): number => {
  const leftCode = left.code ?? null;
  const rightCode = right.code ?? null;
  if (leftCode === null && rightCode !== null) return 1;
  if (leftCode !== null && rightCode === null) return -1;
  if (leftCode !== null && rightCode !== null) {
    const byCode = SPANISH.compare(leftCode, rightCode);
    if (byCode !== 0) return byCode;
  }
  return SPANISH.compare(left.name, right.name);
};

/**
 * Groups a category can go into: same type, top level, not itself. Grouping
 * is one level deep, so a category inside a group is never a candidate.
 */
export const groupsFor = (
  categories: CommonTransactionCategoryDto[],
  type: number,
  selfId?: number,
): CommonTransactionCategoryDto[] =>
  categories
    .filter(
      (candidate) =>
        Number(candidate.type) === type &&
        (candidate.parentId ?? null) === null &&
        candidate.id !== selfId,
    )
    .sort(byCodeThenName);

/** A group with categories inside cannot be moved into another group. */
export const hasLeaves = (
  categories: CommonTransactionCategoryDto[],
  selfId?: number,
): boolean =>
  !!selfId && categories.some((category) => category.parentId === selfId);

/** Trimmed code, or null when empty. Mirrors the backend `normalizeCode`. */
export const normalizeCode = (value?: string | null): string | null => {
  const trimmed = value?.trim() ?? "";
  return trimmed.length ? trimmed : null;
};

/** The backend answers 409 "Code 'X' is already used…" for a repeated code. */
export const isCodeConflictMessage = (message?: string | null): boolean =>
  typeof message === "string" && message.startsWith("Code '");

/** Accepts comma or dot; "" or garbage = null. */
export const parsePercent = (value?: string | null): number | null => {
  const raw = value?.trim().replace(",", ".") ?? "";
  if (!raw.length) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
};

/** "40" instead of "40.0", so the input shows what was typed. */
export const percentToInput = (value?: number | null): string =>
  value === null || value === undefined ? "" : String(value);

/** At most one decimal, per locale: "12,5" / "12.5". */
export const formatPercentValue = (value: number, locale: string): string =>
  `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(value)} %`;
