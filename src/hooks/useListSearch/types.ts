export type UseListSearchReturnType = {
  /** What the field shows (every keystroke). */
  value: string;
  setValue: (value: string) => void;
  /** Debounced and trimmed text to send as filter; "" when not searching. */
  query: string;
  clear: () => void;
};
