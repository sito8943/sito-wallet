import { useCallback, useState } from "react";
import { useDebounce } from "use-debounce";

import { LIST_SEARCH_DEBOUNCE_MS } from "./constants";
import type { UseListSearchReturnType } from "./types";

/** Text of a view's local search, debounced for the list query. */
export function useListSearch(): UseListSearchReturnType {
  const [value, setValue] = useState("");
  const [debounced] = useDebounce(value, LIST_SEARCH_DEBOUNCE_MS);
  const clear = useCallback(() => setValue(""), []);

  return { value, setValue, query: debounced.trim(), clear };
}
