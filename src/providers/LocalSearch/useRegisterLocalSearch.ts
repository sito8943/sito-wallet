import { useContext, useEffect, useRef } from "react";

import { LocalSearchContext } from "./LocalSearchContext";
import type { LocalSearchFocusFn } from "./types";

/**
 * Makes Cmd/Ctrl+F focus this view's search field while it is mounted.
 * No-op outside `LocalSearchProvider` (tests, isolated stories).
 */
export function useRegisterLocalSearch(focus: LocalSearchFocusFn) {
  const context = useContext(LocalSearchContext);
  const focusRef = useRef(focus);

  useEffect(() => {
    focusRef.current = focus;
  }, [focus]);

  useEffect(() => {
    if (!context) return;
    return context.register(() => focusRef.current());
  }, [context]);
}
