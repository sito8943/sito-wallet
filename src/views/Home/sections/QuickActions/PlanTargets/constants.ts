/** Expenses at or above this share of their target turn into a warning. */
export const EXPENSES_WARNING_PERCENT = 80;

/** How far ahead a target can be set: a year, like the phone. */
export const MAX_FUTURE_TARGET_MONTHS = 12;

/** Key of the plan's "Expenses" row; groups use their id. */
export const EXPENSES_ROW_KEY = "expenses";

export const INCOME_ROW_KEY = "income";

export const PLAN_TARGETS_KEY = "_pages:home.quickActions.planTargets";

/** Two amounts this close are the same (floats, never `===`). */
export const SAME_AMOUNT = 0.005;

/** Device preferences, like the phone's: "Repeat every month" and the months emptied by hand. */
export const REPEAT_STORAGE_KEY = "wallet:planTargets:repeat";
export const CLEARED_STORAGE_KEY = "wallet:planTargets:clearedMonths";
