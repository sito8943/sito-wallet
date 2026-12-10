import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleInfo } from "@fortawesome/free-solid-svg-icons";

// types
import type { InfoTooltipPropsType } from "./types";

import "./styles.css";

/** Info icon whose explanation shows in the app tooltip (hover or focus). */
export const InfoTooltip = (props: InfoTooltipPropsType) => {
  const { text, className } = props;

  return (
    <FontAwesomeIcon
      icon={faCircleInfo}
      tabIndex={0}
      aria-label={text}
      data-tooltip-id="tooltip"
      data-tooltip-content={text}
      className={className ? `info-tooltip ${className}` : "info-tooltip"}
    />
  );
};
