import type { ReactNode } from "react";

/** Puts the keyboard focus in a view's own search field. */
export type LocalSearchFocusFn = () => void;

export type LocalSearchContextType = {
  /**
   * Registers a view's search field. Returns the unregister function.
   * The last registered field is the most specific one and wins.
   */
  register: (focus: LocalSearchFocusFn) => () => void;
};

export type LocalSearchProviderPropsType = {
  children: ReactNode;
};
