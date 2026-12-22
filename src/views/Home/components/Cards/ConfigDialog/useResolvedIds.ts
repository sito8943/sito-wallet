import { useEffect, useRef } from "react";

type WithId = { id: number };

const sameIds = (left: number[], right: number[]) =>
  left.length === right.length && left.every((id, i) => id === right[i]);

/**
 * Cards store only ids: when the config dialog opens, turn them into the
 * picker's objects (fresh names, deleted items dropped). Calls `apply` with
 * the resolved items, in the stored order, only when the stored ids or the
 * shown objects are out of step, so it settles after one update.
 */
export const useResolvedIds = <T extends WithId>(
  options: T[] | undefined,
  ids: number[] | undefined,
  selected: T[] | undefined,
  apply: (resolved: T[]) => void,
) => {
  const applyRef = useRef(apply);
  applyRef.current = apply;

  useEffect(() => {
    if (!options) return;
    const resolved = (ids ?? [])
      .map((id) => options.find((item) => item.id === id))
      .filter((item): item is T => !!item);
    const resolvedIds = resolved.map((item) => item.id);
    if (
      !sameIds(resolvedIds, ids ?? []) ||
      !sameIds(
        resolvedIds,
        (selected ?? []).map((item) => item.id),
      )
    )
      applyRef.current(resolved);
  }, [options, ids, selected]);
};
