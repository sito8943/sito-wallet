import { useCallback, useEffect, useMemo, useState } from "react";

// types
import type { PickModeType } from "../types";

/**
 * On-screen picking: start() turns the list into checkboxes, toggle() picks a
 * row, cancel() (or Escape) leaves without doing anything.
 */
export function usePickMode(): PickModeType {
  const [active, setActive] = useState(false);
  const [pickedIds, setPickedIds] = useState<number[]>([]);

  const start = useCallback(() => {
    setPickedIds([]);
    setActive(true);
  }, []);

  const cancel = useCallback(() => {
    setActive(false);
    setPickedIds([]);
  }, []);

  const toggle = useCallback((id: number) => {
    setPickedIds((current) =>
      current.includes(id)
        ? current.filter((picked) => picked !== id)
        : [...current, id],
    );
  }, []);

  useEffect(() => {
    if (!active) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      // Escape inside the group dialog closes the dialog, not the picking.
      if (document.querySelector('[role="dialog"]')) return;
      cancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, cancel]);

  const isPicked = useCallback(
    (id: number) => pickedIds.includes(id),
    [pickedIds],
  );

  return useMemo(
    () => ({ active, pickedIds, start, cancel, toggle, isPicked }),
    [active, cancel, isPicked, pickedIds, start, toggle],
  );
}
