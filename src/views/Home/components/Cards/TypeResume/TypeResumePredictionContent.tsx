import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleInfo } from "@fortawesome/free-solid-svg-icons";

// @sito/dashboard-app
import { classNames } from "@sito/dashboard-app";

import { TypeResumePredictionRow } from "./TypeResumePredictionRow";

// constants
import { PREDICTION_STATUS_ICON } from "./constants";

// utils
import { getPredictionDescriptionKey } from "./utils";

// types
import type { TypeResumePredictionContentPropsType } from "./types";

import "../styles.css";

/** Status, progress and table of a prediction; the card and Home's quick action wrap it in a dialog. */
export const TypeResumePredictionContent = (
  props: TypeResumePredictionContentPropsType,
) => {
  const { prediction, currencyName, currencySymbol } = props;
  const { t } = useTranslation();
  const { status, progress, margin, expense, income, balance, minBalance } =
    prediction;
  const currencyProps = { currencyName, currencySymbol };
  const hint = t("_pages:home.dashboard.transactionTypeResume.prediction.hint");

  return (
    <div className="type-resume-prediction">
      <div
        className={classNames(
          "type-resume-prediction-status",
          `type-resume-prediction-status--${status}`,
        )}
      >
        <FontAwesomeIcon icon={PREDICTION_STATUS_ICON[status]} />
        <div className="type-resume-prediction-status-copy">
          <p className="type-resume-prediction-status-title">
            {t(
              `_pages:home.dashboard.transactionTypeResume.prediction.status.${status}.title`,
            )}
          </p>
          <p className="type-resume-prediction-status-description">
            {t(getPredictionDescriptionKey(prediction), {
              current: expense.current,
              previous: expense.previous,
              predicted: expense.predicted,
              currentBalance: balance?.current,
              predictedBalance: balance?.predicted,
              minBalance,
              margin: Math.round(Math.abs(margin ?? 0) * 100),
            })}
          </p>
        </div>
      </div>
      <div className="type-resume-prediction-progress-row">
        <p className="type-resume-prediction-progress">
          {t(
            "_pages:home.dashboard.transactionTypeResume.prediction.progress",
            {
              elapsed: progress.elapsedDays,
              total: progress.totalDays,
            },
          )}
          {minBalance !== undefined &&
            ` · ${t(
              "_pages:home.dashboard.transactionTypeResume.prediction.minBalance",
              { value: minBalance },
            )}`}
        </p>
        <FontAwesomeIcon
          icon={faCircleInfo}
          tabIndex={0}
          aria-label={hint}
          data-tooltip-id="tooltip"
          data-tooltip-content={hint}
          className="type-resume-prediction-info"
        />
      </div>
      <div className="type-resume-prediction-table">
        <span aria-hidden="true" />
        <span className="type-resume-compare-header">
          {t(
            "_pages:home.dashboard.transactionTypeResume.compareColumns.previous",
          )}
        </span>
        <span className="type-resume-compare-header">
          {t(
            "_pages:home.dashboard.transactionTypeResume.compareColumns.current",
          )}
        </span>
        <span
          className="type-resume-compare-header"
          title={t(
            "_pages:home.dashboard.transactionTypeResume.prediction.estimate",
          )}
        >
          {t(
            "_pages:home.dashboard.transactionTypeResume.prediction.columns.predicted",
          )}
        </span>
        {income && (
          <TypeResumePredictionRow
            {...currencyProps}
            label={t(
              "_pages:home.dashboard.transactionTypeResume.prediction.rows.income",
            )}
            values={income}
          />
        )}
        <TypeResumePredictionRow
          {...currencyProps}
          label={t(
            "_pages:home.dashboard.transactionTypeResume.prediction.rows.expense",
          )}
          values={expense}
        />
        {balance && (
          <TypeResumePredictionRow
            {...currencyProps}
            label={t(
              "_pages:home.dashboard.transactionTypeResume.prediction.rows.balance",
            )}
            values={balance}
            total
          />
        )}
      </div>
    </div>
  );
};
