import type { TransactionCategoryDto, UpdateTransactionCategoryDto } from "lib";
import { TransactionType } from "lib";
import type { TransactionCategoryFormType } from "../types";
import { CATEGORY_KIND_ALLOCATION } from "../constants";
import { normalizeCode, parsePercent, percentToInput } from "./grouping";

export const DEFAULT_TRANSACTION_CATEGORY_COLOR = "#0d0d0d";

export const normalizeTransactionCategoryColor = (
  value?: string | null,
): string => {
  if (typeof value !== "string") return DEFAULT_TRANSACTION_CATEGORY_COLOR;

  const parsed = value.trim();

  return /^#([0-9A-Fa-f]{6})$/.test(parsed)
    ? parsed.toLowerCase()
    : DEFAULT_TRANSACTION_CATEGORY_COLOR;
};

/**
 * Always sends the four grouping fields: the backend copies every field of an
 * update, so leaving one out would clear it. kind and budgetPercent only go on
 * groups, kind only on Out groups (same rules as the backend and Android).
 */
export const formToDto = ({
  id,
  name,
  description,
  color,
  type,
  userId,
  code,
  parentId,
  isAllocation,
  budgetPercent,
}: TransactionCategoryFormType): UpdateTransactionCategoryDto => {
  const isGroup = parentId === null || parentId === undefined;
  const canBeAllocation =
    isGroup && Number(type) === Number(TransactionType.Out);
  return {
    id,
    name,
    description,
    color: normalizeTransactionCategoryColor(color),
    type: type,
    userId: userId,
    code: normalizeCode(code),
    parentId: isGroup ? null : parentId,
    kind: canBeAllocation && isAllocation ? CATEGORY_KIND_ALLOCATION : null,
    budgetPercent: isGroup ? parsePercent(budgetPercent) : null,
  };
};

export const dtoToForm = ({
  code,
  parentId,
  kind,
  budgetPercent,
  ...dto
}: TransactionCategoryDto): TransactionCategoryFormType => ({
  ...dto,
  color: normalizeTransactionCategoryColor(dto.color),
  userId: dto.user?.id ?? 0,
  code: code ?? "",
  parentId: parentId ?? null,
  isAllocation: kind === CATEGORY_KIND_ALLOCATION,
  budgetPercent: percentToInput(budgetPercent),
});

const emptyGrouping = {
  code: "",
  parentId: null,
  isAllocation: false,
  budgetPercent: "",
};

export const addEmptyTransactionCategory: Omit<
  TransactionCategoryFormType,
  "id"
> = {
  name: "",
  description: "",
  color: DEFAULT_TRANSACTION_CATEGORY_COLOR,
  type: TransactionType.In,
  userId: 0,
  auto: false,
  ...emptyGrouping,
};

export const emptyTransactionCategory: TransactionCategoryFormType = {
  id: 0,
  name: "",
  description: "",
  color: DEFAULT_TRANSACTION_CATEGORY_COLOR,
  type: TransactionType.In,
  userId: 0,
  auto: false,
  ...emptyGrouping,
};

export * from "./grouping";
export * from "./listGrouping";
