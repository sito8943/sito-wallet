import { useCallback, useEffect, useMemo, useRef } from "react";

import { LocalSearchContext } from "./LocalSearchContext";
import type { LocalSearchFocusFn, LocalSearchProviderPropsType } from "./types";
import { isFindHotkey, openGlobalSearch } from "./utils";

/**
 * Routes Cmd/Ctrl+F to the most specific search: the view's own search field
 * when it registered one, the global search otherwise.
 */
export function LocalSearchProvider(props: LocalSearchProviderPropsType) {
  const { children } = props;
  const stackRef = useRef<LocalSearchFocusFn[]>([]);

  const register = useCallback((focus: LocalSearchFocusFn) => {
    stackRef.current = [...stackRef.current, focus];
    return () => {
      stackRef.current = stackRef.current.filter((entry) => entry !== focus);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isFindHotkey(event)) return;
      event.preventDefault();
      const stack = stackRef.current;
      const focusLocal = stack[stack.length - 1];
      if (focusLocal) focusLocal();
      else openGlobalSearch();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const value = useMemo(() => ({ register }), [register]);

  return (
    <LocalSearchContext.Provider value={value}>
      {children}
    </LocalSearchContext.Provider>
  );
}
