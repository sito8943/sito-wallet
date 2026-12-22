import type { TransactionCategoryDto } from "lib";
import { TransactionType } from "lib";

import { byCodeThenName } from "./grouping";

export interface CategoryEntry {
  category: TransactionCategoryDto;
  leaves: TransactionCategoryDto[];
}

export interface CategoryTypeSection {
  type: TransactionType;
  entries: CategoryEntry[];
}

/**
 * Top-level categories (groups first-class, by code then name) with their
 * leaves, one section per type (Out, then In). A leaf whose group is not in
 * the list is shown as top level so it never disappears.
 */
export const groupCategoriesForList = (
  items: TransactionCategoryDto[],
): CategoryTypeSection[] => {
  const ids = new Set(items.map((item) => item.id));
  const leavesByParent = new Map<number, TransactionCategoryDto[]>();
  const topLevel: TransactionCategoryDto[] = [];

  items.forEach((item) => {
    const parentId = item.parentId ?? null;
    if (parentId !== null && ids.has(parentId)) {
      leavesByParent.set(parentId, [
        ...(leavesByParent.get(parentId) ?? []),
        item,
      ]);
    } else {
      topLevel.push(item);
    }
  });

  return [TransactionType.Out, TransactionType.In]
    .map((type) => ({
      type,
      entries: topLevel
        .filter((item) => Number(item.type) === Number(type))
        .sort(byCodeThenName)
        .map((category) => ({
          category,
          leaves: [...(leavesByParent.get(category.id) ?? [])].sort(
            byCodeThenName,
          ),
        })),
    }))
    .filter((section) => section.entries.length > 0);
};

export type CategoryBlock =
  | { kind: "flat"; items: TransactionCategoryDto[] }
  | {
      kind: "group";
      group: TransactionCategoryDto;
      leaves: TransactionCategoryDto[];
    };

/** Consecutive categories without leaves share one grid; a group gets its own. */
export const toCategoryBlocks = (entries: CategoryEntry[]): CategoryBlock[] =>
  entries.reduce<CategoryBlock[]>((blocks, { category, leaves }) => {
    if (leaves.length > 0) {
      blocks.push({ kind: "group", group: category, leaves });
      return blocks;
    }
    const last = blocks[blocks.length - 1];
    if (last?.kind === "flat") last.items.push(category);
    else blocks.push({ kind: "flat", items: [category] });
    return blocks;
  }, []);

export interface CategoryFlatSection {
  type: TransactionType;
  items: TransactionCategoryDto[];
}

/** "By type" view: one flat section per type (Out, then In), by code then name. */
export const sectionsByType = (
  items: TransactionCategoryDto[],
): CategoryFlatSection[] =>
  [TransactionType.Out, TransactionType.In]
    .map((type) => ({
      type,
      items: items
        .filter((item) => Number(item.type) === Number(type))
        .sort(byCodeThenName),
    }))
    .filter((section) => section.items.length > 0);

/** "By group" view: groups with their leaves, no type sections (Out first). */
export const entriesByGroup = (
  items: TransactionCategoryDto[],
): CategoryEntry[] =>
  groupCategoriesForList(items).flatMap((section) => section.entries);
