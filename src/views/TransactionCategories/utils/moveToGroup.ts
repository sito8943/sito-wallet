import type {
  AddTransactionCategoryDto,
  CommonTransactionCategoryDto,
  TransactionCategoryDto,
  UpdateTransactionCategoryDto,
} from "lib";

import {
  dtoToForm,
  formToDto,
  DEFAULT_TRANSACTION_CATEGORY_COLOR,
} from "./index";
import { groupsFor, hasLeaves } from "./grouping";

/** Value of the group picker option that creates a new group. */
export const NEW_GROUP_OPTION = "new";

/** Nothing in the selection can go into the chosen group. */
export class NothingToMoveError extends Error {
  constructor() {
    super("nothing-to-move");
    this.name = "NothingToMoveError";
  }
}

/** Moving needs one type: a group only holds categories of its own type. */
export const hasMixedTypes = (
  categories: Pick<TransactionCategoryDto, "type">[],
): boolean =>
  new Set(categories.map((category) => Number(category.type))).size > 1;

export interface MovePlan {
  movable: TransactionCategoryDto[];
  /** Groups with categories inside: grouping is one level deep. */
  skippedWithLeaves: number;
  /** Already in the target group (or the target itself). */
  skippedAlready: number;
}

/**
 * Splits the selection into what can move and what is skipped.
 * `targetGroupId` is null while the group is still to be created.
 */
export const planMove = (
  selected: TransactionCategoryDto[],
  all: CommonTransactionCategoryDto[],
  targetGroupId: number | null,
): MovePlan => {
  const plan: MovePlan = {
    movable: [],
    skippedWithLeaves: 0,
    skippedAlready: 0,
  };

  selected.forEach((category) => {
    if (targetGroupId !== null && category.id === targetGroupId) {
      plan.skippedAlready += 1;
    } else if (
      targetGroupId !== null &&
      (category.parentId ?? null) === targetGroupId
    ) {
      plan.skippedAlready += 1;
    } else if (hasLeaves(all, category.id)) {
      plan.skippedWithLeaves += 1;
    } else {
      plan.movable.push(category);
    }
  });

  return plan;
};

/** Groups the selection can go into: same type, none of them selected. */
export const targetGroupsFor = (
  selected: TransactionCategoryDto[],
  all: CommonTransactionCategoryDto[],
): CommonTransactionCategoryDto[] => {
  if (!selected.length) return [];
  const selectedIds = new Set(selected.map((category) => category.id));
  return groupsFor(all, Number(selected[0].type)).filter(
    (group) => !selectedIds.has(group.id),
  );
};

/**
 * Full current category with only `parentId` changed. The backend copies every
 * field, so it goes through the same mapping as the edit form (a leaf carries
 * no kind or target).
 */
export const buildMovePayload = (
  movable: TransactionCategoryDto[],
  parentId: number,
): UpdateTransactionCategoryDto[] =>
  movable.map((category) => formToDto({ ...dtoToForm(category), parentId }));

/** A plain top-level group of the same type, created before the move. */
export const buildNewGroupDto = (
  name: string,
  type: TransactionCategoryDto["type"],
  userId: number,
): AddTransactionCategoryDto => ({
  name,
  description: "",
  color: DEFAULT_TRANSACTION_CATEGORY_COLOR,
  userId,
  type,
  code: null,
  parentId: null,
  kind: null,
  budgetPercent: null,
});
