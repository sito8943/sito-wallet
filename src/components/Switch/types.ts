import type { ReactNode } from "react";

export type SwitchPropsType = {
  id: string;
  checked: boolean;
  label: string;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
  /** Extra content after the label, e.g. an info icon. */
  children?: ReactNode;
};
