// components
import { InfoTooltip } from "../InfoTooltip";

// types
import type { FieldWithInfoPropsType } from "./types";

import "./styles.css";

/** A form field with its explanation in an info tooltip at its side. */
export const FieldWithInfo = (props: FieldWithInfoPropsType) => {
  const { info, children } = props;

  return (
    <div className="field-with-info">
      {children}
      <InfoTooltip text={info} />
    </div>
  );
};
