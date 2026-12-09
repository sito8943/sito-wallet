import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

// @sito/dashboard-app
import {
  Button,
  CheckInput,
  classNames,
  Dialog,
  State,
  TextInput,
} from "@sito/dashboard-app";

// components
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

        <div
          className="month-summary-chips"
          role="group"
          aria-label={t(`${KEY}.scopeLabel`)}
        >
          {Object.values(PlanTargetsScope).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={scope === option}
              className={classNames(
                "month-summary-chip",
                scope === option && "month-summary-chip--active",
              )}
              onClick={() => planTargets.setScope(option)}
            >
              {t(`${KEY}.scope.${option}`)}
            </button>
          ))}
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
          />
          {(save.isError ||
            clear.isError ||
            planTargets.toggleRepeat.isError) && (
            <p className="plan-targets-error">{t(`${KEY}.saveFailed`)}</p>
          )}
          <div className="plan-targets-form-actions">
            {monthTarget && (
              <Button
                type="button"
                variant="outlined"
                color="error"
                disabled={saving}
                onClick={handleClear}
              >
                {t(`${KEY}.clear`)}
              </Button>
            )}
            <Button
              type="submit"
              variant="submit"
              color="primary"
              disabled={saving}
            >
              {t("_accessibility:buttons.save")}
            </Button>
          </div>
        </form>

        <div className="plan-targets-repeat">
          <CheckInput
            id="plan-targets-repeat"
            checked={planTargets.repeat}
            disabled={saving}
            label={t(`${KEY}.repeat`)}
            inputClassName="dashboard-card-toggle-input"
            containerClassName="dashboard-card-toggle"
            onChange={(event) =>
              planTargets.toggleRepeat.mutate(event.currentTarget.checked)
            }
          />
          <p className="plan-targets-caption">{t(`${KEY}.repeatHint`)}</p>
        </div>

        <hr className="plan-targets-divider" />

        <p className="plan-targets-caption">
          {t(`${KEY}.caption.${scope}`, { month: monthLabel })}
        </p>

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
