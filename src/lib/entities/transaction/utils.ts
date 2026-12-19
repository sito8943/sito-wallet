import type { CommonTransactionCategoryDto } from "../transactionCategory";
import type { TransactionDto } from "./TransactionDto";

const parseCategoryArray = (
  categories: CommonTransactionCategoryDto[] | null | undefined,
): CommonTransactionCategoryDto[] => {
  if (!Array.isArray(categories)) return [];

  const seenIds = new Set<number>();
  return categories.filter((category) => {
    if (!category) return false;
    if (seenIds.has(category.id)) return false;

    seenIds.add(category.id);
    return true;
  });
};

export const getTransactionCategories = (
  transaction:
    Pick<TransactionDto, "categories" | "category"> | null | undefined,
): CommonTransactionCategoryDto[] => {
  if (!transaction) return [];

  const nextCategories = parseCategoryArray(transaction.categories);
  if (nextCategories.length) return nextCategories;

  return transaction.category ? [transaction.category] : [];
};

export const getPrimaryTransactionCategory = (
  transaction:
    Pick<TransactionDto, "categories" | "category"> | null | undefined,
): CommonTransactionCategoryDto | null =>
  getTransactionCategories(transaction)[0] ?? null;

export const hasMixedTransactionCategoryTypes = (
  categories: CommonTransactionCategoryDto[] | null | undefined,
): boolean => {
  const nextCategories = parseCategoryArray(categories);
  if (nextCategories.length <= 1) return false;

  const firstType = nextCategories[0]?.type;
  return nextCategories.some((category) => category.type !== firstType);
};

export const normalizeSelectedTransactionCategories = (
  categories: CommonTransactionCategoryDto[] | null | undefined,
): CommonTransactionCategoryDto[] => {
  const nextCategories = parseCategoryArray(categories);
  if (!nextCategories.length) return [];

  const firstType = nextCategories[0].type;
  return nextCategories.filter((category) => category.type === firstType);
};

const TRANSFER_IN_KEY = "TRANSFER_IN";
const TRANSFER_OUT_KEY = "TRANSFER_OUT";
const TRANSFER_IN_NAME = "transfer-in";
const TRANSFER_OUT_NAME = "transfer-out";

/** Display name of a category: translated for system categories, raw otherwise. */
export const getTransactionCategoryDisplayName = (
  category: Pick<CommonTransactionCategoryDto, "name" | "auto" | "systemKey">,
  t: (key: string) => string,
): string => {
  const systemKey = category.systemKey?.toUpperCase();
  const isAuto = Boolean(category.auto);

  if (
    systemKey === TRANSFER_IN_KEY ||
    (isAuto && category.name === TRANSFER_IN_NAME)
  )
    return t("_entities:transactionCategory.name.transferIn");
  if (
    systemKey === TRANSFER_OUT_KEY ||
    (isAuto && category.name === TRANSFER_OUT_NAME)
  )
    return t("_entities:transactionCategory.name.transferOut");

  return isAuto ? t("_entities:transactionCategory.name.init") : category.name;
};
