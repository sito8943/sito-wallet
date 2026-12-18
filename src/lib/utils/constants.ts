/** "YYYY-MM-DD" (date without time, read as a local date). */
export const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Placeholder shown for an empty or invalid date. */
export const EMPTY_DATE_LABEL = "-";

/** From this absolute amount up, `compact` shortens it; below it stays exact. */
export const COMPACT_AMOUNT_THRESHOLD = 1000;

/** Decimals kept in a compact amount ("1.2K"). */
export const COMPACT_FRACTION_DIGITS = 1;

/** Money is always shown with cents. */
export const AMOUNT_FRACTION_DIGITS = 2;
