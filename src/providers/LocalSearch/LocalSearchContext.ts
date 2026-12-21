import { createContext } from "react";

import type { LocalSearchContextType } from "./types";

export const LocalSearchContext = createContext<LocalSearchContextType | null>(
  null,
);
