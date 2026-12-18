import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  faCircleNotch,
  faEllipsisVertical,
  faPlus,
  faReceipt,
} from "@fortawesome/free-solid-svg-icons";

// @sito/dashboard-app
import { IconButton } from "@sito/dashboard-app";
// @sito/dashboard
import { classNames } from "@sito/dashboard";

// components
import { BottomNavAction } from "components";
import {
  AddTransactionDialog,
  RECEIPT_SCAN_INPUT_ID,
  ReceiptScanInput,
  useQuickAddTransaction,
} from "views/Transactions";
import { HomePredictionDialog } from "./HomePredictionDialog";
import { PlanTargetsDialog } from "./PlanTargets";

// hooks
import { useTypeResumeDialog } from "../../components/Cards/TypeResume/useTypeResumeDialog";

// constants
import {
  PREDICTION_STATUS_COLOR,
  PREDICTION_STATUS_ICON,
} from "../../components/Cards/TypeResume/constants";
import { PLAN_TARGETS_ICON, QUICK_ACTIONS_MENU_ID } from "./constants";

// types
import type { QuickActionType, QuickActionsPropsType } from "./types";

import "./styles.css";

/**
 * Home's quick actions, like the phone home's buttons: a FAB that opens
 * add transaction, scan a receipt, the period prediction and the monthly
 * finances. The bottom-nav
 * "Add" still opens a new transaction directly. No account is preselected:
 * Home has no account context, the form asks.
 */
export function QuickActions(props: QuickActionsPropsType) {
  const { prediction } = props;
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const predictionDialog = useTypeResumeDialog();
  const planTargetsDialog = useTypeResumeDialog();

  const { addTransaction, receiptScan } = useQuickAddTransaction({
    account: null,
  });
  const { openDialog } = addTransaction;

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const status = prediction?.prediction?.status ?? "unknown";
  const scanLabel = t(
    receiptScan.isScanning
      ? "_pages:transactions.receipt.scanning"
      : "_pages:transactions.receipt.scan",
  );
  // Top to bottom, as they stack above the toggle
  const actions: QuickActionType[] = [
    {
      id: "prediction",
      icon: PREDICTION_STATUS_ICON[status],
      color: PREDICTION_STATUS_COLOR[status],
      label: prediction?.prediction
        ? `${t("_pages:home.dashboard.transactionTypeResume.prediction.title")}: ${t(
            `_pages:home.dashboard.transactionTypeResume.prediction.status.${status}.title`,
          )}`
        : t("_pages:home.dashboard.transactionTypeResume.prediction.title"),
      disabled: !prediction,
      onClick: predictionDialog.openDialog,
    },
    {
      id: "planTargets",
      icon: PLAN_TARGETS_ICON,
      label: t("_pages:home.quickActions.planTargets.title"),
      onClick: planTargetsDialog.openDialog,
    },
    {
      id: "receipt",
      icon: receiptScan.isScanning ? faCircleNotch : faReceipt,
      label: scanLabel,
      disabled: receiptScan.isScanning,
      onClick: () => document.getElementById(RECEIPT_SCAN_INPUT_ID)?.click(),
    },
    {
      id: "add",
      icon: faPlus,
      label: t("_pages:transactions.add"),
      onClick: () => openDialog(),
    },
  ];

  const toggleLabel = t("_pages:home.quickActions.title");

  return (
    <>
      <BottomNavAction action={useCallback(() => openDialog(), [openDialog])} />
      <div
        ref={rootRef}
        className={classNames("quick-actions", open && "quick-actions--open")}
      >
        {/* Always mounted so it can animate; inert while closed */}
        <ul
          id={QUICK_ACTIONS_MENU_ID}
          className="quick-actions-menu"
          aria-label={toggleLabel}
          inert={!open}
        >
          {actions.map((action, index) => (
            <li
              key={action.id}
              className="quick-actions-item"
              // Nearest to the toggle moves first when opening
              style={{
                transitionDelay: `${(open ? actions.length - 1 - index : index) * 30}ms`,
              }}
            >
              <span className="quick-actions-label" aria-hidden="true">
                {action.label}
              </span>
              <IconButton
                type="button"
                icon={action.icon}
                color={action.color}
                disabled={action.disabled}
                aria-label={action.label}
                className="quick-actions-button"
                onClick={() => {
                  setOpen(false);
                  action.onClick();
                }}
              />
            </li>
          ))}
        </ul>
        <IconButton
          type="button"
          icon={receiptScan.isScanning ? faCircleNotch : faEllipsisVertical}
          variant="submit"
          color="primary"
          aria-label={receiptScan.isScanning ? scanLabel : toggleLabel}
          aria-expanded={open}
          aria-controls={open ? QUICK_ACTIONS_MENU_ID : undefined}
          data-tooltip-id="tooltip"
          data-tooltip-content={
            receiptScan.isScanning ? scanLabel : toggleLabel
          }
          className={classNames(
            "quick-actions-toggle",
            receiptScan.isScanning && "quick-actions-toggle--scanning",
          )}
          onClick={() => setOpen((value) => !value)}
        />
      </div>
      <ReceiptScanInput onScan={receiptScan.scan} />
      <AddTransactionDialog {...addTransaction} />
      {prediction && (
        <HomePredictionDialog {...predictionDialog} prediction={prediction} />
      )}
      <PlanTargetsDialog {...planTargetsDialog} />
    </>
  );
}
