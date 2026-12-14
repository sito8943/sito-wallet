import { useEffect, useRef } from "react";

import { isEditableTarget, isModalOpen } from "./utils";

/**
 * Escape leaves a detail page (same as its Cancel). Inside a field the first
 * Escape only blurs it; while a dialog is open the dialog handles Escape.
 * Escapes already handled (defaultPrevented), e.g. by the open side menu of
 * @sito/dashboard-app >= 0.5.5, are skipped.
 */
export function useEscapeToLeave(onLeave: () => void, enabled = true) {
  const onLeaveRef = useRef(onLeave);

  useEffect(() => {
    onLeaveRef.current = onLeave;
  }, [onLeave]);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (isModalOpen()) return;
      if (isEditableTarget(event.target)) {
        event.target.blur();
        return;
      }
      onLeaveRef.current();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [enabled]);
}
