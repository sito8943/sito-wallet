export interface MoveTransactionCategoriesDto {
  /** Categories to move; the server skips the ones already in the target. */
  ids: number[];
  /** Target group: top level and of the same type as every id. */
  parentId: number;
}
