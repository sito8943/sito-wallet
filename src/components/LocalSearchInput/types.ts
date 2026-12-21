import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";

export type LocalSearchInputPropsType = {
  value: string;
  onChange: (value: string) => void;
  /** What is being searched, e.g. "Search products". */
  placeholder: string;
  className?: string;
};

export type LocalSearchNoResultsPropsType = {
  query: string;
  onClear: () => void;
  /** Defaults to a magnifying glass. */
  icon?: IconDefinition;
};
