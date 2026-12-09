// @sito/dashboard-app
import { classNames } from "@sito/dashboard-app";

// types
import type { SwitchPropsType } from "./types";

import "./styles.css";

/** On/off setting that applies at once (a checkbox is for forms). */
export const Switch = (props: SwitchPropsType) => {
  const { id, checked, label, disabled, onChange, children } = props;

  return (
    <div className="switch">
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        className={classNames("switch-track", checked && "switch-track--on")}
        onClick={() => onChange(!checked)}
      >
        <span className="switch-thumb" />
      </button>
      <label htmlFor={id} className="switch-label">
        {label}
      </label>
      {children}
    </div>
  );
};
