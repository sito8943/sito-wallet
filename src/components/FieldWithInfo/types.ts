import type { ReactNode } from "react";

export type FieldWithInfoPropsType = {
  /** Explanation that used to be the field's helper text */
  info: string;
  children: ReactNode;
};
