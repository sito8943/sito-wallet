export type EmptyListPropsType = {
  /** Headline: what the list is, now empty ("No accounts yet"). */
  title: string;
  /** Why it is empty and what filling it gives. */
  text: string;
  /** Label of the one button ("Add an account"). */
  actionLabel: string;
  onAction: () => void;
  disabled?: boolean;
};
