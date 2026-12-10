import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faCircleInfo,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";

// @sito/dashboard-app
import {
  Button,
  classNames,
  Dialog,
  State,
  TextInput,
} from "@sito/dashboard-app";

// components
import { Switch } from "components";
import { MonthNavigator } from "../../../components/Cards/MonthSummary/MonthNavigator";
import { PlanTargetRow } from "./PlanTargetRow";

// hooks
import { usePlanTargets } from "./usePlanTargets";

// utils
import { formatMonthLabel } from "../../../components/Cards/MonthSummary/utils";
import { parseTargetAmount } from "./utils";

// constants
import { EXPENSES_WARNING_PERCENT, PLAN_TARGETS_KEY as KEY } from "./constants";
import { PLAN_TARGETS_ICON } from "../constants";

// types
import {
  PlanOverallStatus,
  PlanTargetsScope,
  type PlanTargetsDialogPropsType,
} from "./types";

import "../../../components/Cards/MonthSummary/styles.css";
import "./styles.css";

/**
 * "Finanzas del mes", like the phone's dialog: the month's income target and
 * each plan row (income, allocation groups, expenses) against it.
 */
export const PlanTargetsDialog = (props: PlanTargetsDialogPropsType) => {
  const { open, closeDialog } = props;
  const { t, i18n } = useTranslation();
  const planTargets = usePlanTargets(open);
  const { month, scope, monthTarget, plan, currency, save, clear } =
    planTargets;
  // Null until edited: the field shows the saved target
  const [draft, setDraft] = useState<string | null>(null);
  const [draftError, setDraftError] = useState<string | null>(null);

  const value = draft ?? (monthTarget ? String(monthTarget.amount) : "");
  const saving =
    save.isPending || clear.isPending || planTargets.toggleRepeat.isPending;
  const monthLabel = formatMonthLabel(month, i18n.language);
  const caption = t(`${KEY}.caption.${scope}`, { month: monthLabel });

  const resetDraft = () => {
    setDraft(null);
    setDraftError(null);
  };

  const handleClose = () => {
    resetDraft();
    planTargets.reset();
    closeDialog();
  };

  const handleSave = () => {
    const amount = parseTargetAmount(value);
    let error: string | null = null;
    if (!value.trim()) error = "required";
    else if (amount == null || amount <= 0) error = "notPositive";
    else if (!currency) error = "noCurrency";
    if (error) {
      setDraftError(t(`${KEY}.errors.${error}`));
      return;
    }
    save.mutate(amount as number, { onSuccess: resetDraft });
  };

  const handleClear = () => {
    if (monthTarget) clear.mutate(monthTarget.id, { onSuccess: resetDraft });
  };

  const changeMonth = (go: () => void) => {
    resetDraft();
    go();
  };

  return (
    <Dialog
      open={open}
      handleClose={handleClose}
      title={t(`${KEY}.title`)}
      className="plan-targets-dialog"
      mobileFullScreen
    >
      <div
        className={classNames(
          "plan-targets",
          planTargets.isRefreshing && "plan-targets--refreshing",
        )}
        aria-busy={planTargets.isRefreshing}
      >
        <MonthNavigator
          value={month}
          locale={i18n.language}
          canGoNext={planTargets.canGoNext}
          onPrevious={() => changeMonth(planTargets.previousMonth)}
          onNext={() => changeMonth(planTargets.nextMonth)}
        />

        <div className="plan-targets-scope-row">
          <div
            className="plan-targets-scope"
            role="group"
            aria-label={t(`${KEY}.scopeLabel`)}
          >
            {Object.values(PlanTargetsScope).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={scope === option}
                className={classNames(
                  "month-summary-chip plan-targets-scope-option",
                  scope === option && "month-summary-chip--active",
                )}
                onClick={() => planTargets.setScope(option)}
              >
                {t(`${KEY}.scope.${option}`)}
              </button>
            ))}
          </div>
          <FontAwesomeIcon
            icon={faCircleInfo}
            tabIndex={0}
            aria-label={caption}
            data-tooltip-id="tooltip"
            data-tooltip-content={caption}
            className="plan-targets-info"
          />
        </div>

        <form
          className="plan-targets-form"
          onSubmit={(event) => {
            event.preventDefault();
            handleSave();
          }}
        >
          <TextInput
            name="plan-targets-income"
            type="number"
            step="any"
            inputMode="decimal"
            value={value}
            disabled={saving}
            label={`${t(`${KEY}.incomeTarget`)}${currency?.symbol ? ` (${currency.symbol})` : ""}`}
            state={draftError ? State.error : State.default}
            helperText={draftError ?? undefined}
            onChange={(event) => {
              setDraft(event.currentTarget.value);
              setDraftError(null);
            }}
            inputClassName="plan-targets-input"
          >
            {/* Inside the field to save height */}
            <div className="plan-targets-input-actions">
              {monthTarget && (
                <Button
                  type="button"
                  variant="text"
                  color="error"
                  disabled={saving}
                  aria-label={t(`${KEY}.clear`)}
                  className="plan-targets-input-action"
                  onClick={handleClear}
                >
                  <FontAwesomeIcon icon={faTrash} />
                  <span>{t(`${KEY}.clear`)}</span>
                </Button>
              )}
              <Button
                type="submit"
                variant="text"
                color="primary"
                disabled={saving}
                aria-label={t("_accessibility:buttons.save")}
                className="plan-targets-input-action"
              >
                <FontAwesomeIcon icon={faCheck} />
                <span>{t("_accessibility:buttons.save")}</span>
              </Button>
            </div>
          </TextInput>
          {(save.isError ||
            clear.isError ||
            planTargets.toggleRepeat.isError) && (
            <p className="plan-targets-error">{t(`${KEY}.saveFailed`)}</p>
          )}
        </form>

        <div className="plan-targets-repeat">
          <Switch
            id="plan-targets-repeat"
            checked={planTargets.repeat}
            disabled={saving}
            label={t(`${KEY}.repeat`)}
            onChange={(checked) => planTargets.toggleRepeat.mutate(checked)}
          >
            <FontAwesomeIcon
              icon={faCircleInfo}
              tabIndex={0}
              aria-label={t(`${KEY}.repeatHint`)}
              data-tooltip-id="tooltip"
              data-tooltip-content={t(`${KEY}.repeatHint`)}
              className="plan-targets-info"
            />
          </Switch>
        </div>

        <hr className="plan-targets-divider" />

        {planTargets.isError && (
          <p className="plan-targets-error">{t(`${KEY}.loadFailed`)}</p>
        )}
        {planTargets.isLoading && (
          <p className="plan-targets-caption">{t(`${KEY}.loading`)}</p>
        )}
        {plan && (
          <>
            {plan.overall === PlanOverallStatus.NoTarget ? (
              <p className="plan-targets-caption">{t(`${KEY}.noTarget`)}</p>
            ) : (
              <div
                className={`plan-targets-banner plan-targets-banner--${plan.overall}`}
              >
                <FontAwesomeIcon icon={PLAN_TARGETS_ICON} />
                <span>
                  {t(`${KEY}.overall.${plan.overall}`, {
                    percent: EXPENSES_WARNING_PERCENT,
                  })}
                </span>
              </div>
            )}
            <ul className="plan-targets-rows">
              {plan.rows.map((row) => (
                <PlanTargetRow key={row.key} row={row} currency={currency} />
              ))}
            </ul>
          </>
        )}
      </div>
    </Dialog>
  );
};
