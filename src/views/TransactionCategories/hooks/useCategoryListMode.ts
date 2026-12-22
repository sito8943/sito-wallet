import { useCallback, useState } from "react";

// constants
import { CATEGORY_LIST_MODE_KEY } from "../constants";

// types
import type { CategoryListMode } from "../types";

const readMode = (): CategoryListMode => {
  try {
    return window.localStorage.getItem(CATEGORY_LIST_MODE_KEY) === "type"
      ? "type"
      : "group";
  } catch (error) {
    // Blocked storage (private window): start from the default view.
    console.warn("Categories list mode not readable", error);
    return "group";
  }
};

/** By group / by type, remembered on this device. */
export function useCategoryListMode() {
  const [mode, setMode] = useState<CategoryListMode>(readMode);

  const toggle = useCallback(() => {
    setMode((current) => {
      const next: CategoryListMode = current === "group" ? "type" : "group";
      try {
        window.localStorage.setItem(CATEGORY_LIST_MODE_KEY, next);
      } catch (error) {
        console.warn("Categories list mode not saved", error);
      }
      return next;
    });
  }, []);

  return { mode, toggle };
}
