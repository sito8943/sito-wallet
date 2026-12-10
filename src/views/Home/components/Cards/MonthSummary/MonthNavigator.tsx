import { useTranslation } from "react-i18next";

// icons
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChevronLeft,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";

// types
import type { MonthSummaryNavigatorPropsType } from "./types";

// utils
import { formatMonthLabel } from "./utils";

export const MonthNavigator = (props: MonthSummaryNavigatorPropsType) => {
  const {
    value,
    locale,
    canGoNext,
    canGoPrevious = true,
    onPrevious,
    onNext,
  } = props;
  const { t } = useTranslation();

  return (
    <div className="month-summary-navigator">
      <button
        type="button"
        className="month-summary-nav-button"
        onClick={onPrevious}
        disabled={!canGoPrevious}
        aria-label={t("_pages:home.dashboard.monthSummary.previousMonth")}
      >
        <FontAwesomeIcon icon={faChevronLeft} />
      </button>
      <span className="month-summary-month poppins" aria-live="polite">
        {formatMonthLabel(value, locale)}
      </span>
      <button
        type="button"
        className="month-summary-nav-button"
        onClick={onNext}
        disabled={!canGoNext}
        aria-label={t("_pages:home.dashboard.monthSummary.nextMonth")}
      >
        <FontAwesomeIcon icon={faChevronRight} />
      </button>
    </div>
  );
};
