import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Controller } from "react-hook-form";

// @sito/dashboard-app
import { ConfirmationDialog, ParagraphInput } from "@sito/dashboard-app";
import { FormDialog } from "components/FormDialog";
// @sito/dashboard
import { TextInput } from "@sito/dashboard";

// icons
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faScaleBalanced } from "@fortawesome/free-solid-svg-icons";

// components
import { Money } from "components";

// types
import type {
  AdjustBalanceDialogPropsType,
  AdjustBalanceFormType,
} from "../types";

import "./styles.css";

export function AdjustBalanceDialog(props: AdjustBalanceDialogPropsType) {
  const { selectedAccount, control, setValue, open, isLoading } = props;
  const { t } = useTranslation();

  useEffect(() => {
    if (open && selectedAccount && setValue) {
      setValue("newBalance", String(selectedAccount.balance));
      setValue("description", "");
    }
  }, [open, selectedAccount, setValue]);

  return (
    <>
      <FormDialog<AdjustBalanceFormType> {...props}>
        {selectedAccount && (
          <div className="adjust-balance-current">
            <FontAwesomeIcon icon={faScaleBalanced} />
            <span>
              {t("_pages:accounts.actions.adjustBalance.dialog.currentBalance")}
              :{" "}
              <strong>
                <Money
                  amount={selectedAccount.balance}
                  currency={selectedAccount.currency}
                />
              </strong>
            </span>
          </div>
        )}
        <Controller
          control={control}
          name="newBalance"
          rules={{
            required: t("_entities:account.balance.required"),
            validate: (value) =>
              Number(value) !== selectedAccount?.balance ||
              t("_pages:accounts.actions.adjustBalance.dialog.sameBalance"),
          }}
          disabled={isLoading}
          render={({ field: { value, ...rest } }) => (
            <TextInput
              id="newBalance"
              required
              type="number"
              step="any"
              value={value ?? ""}
              label={t(
                "_pages:accounts.actions.adjustBalance.dialog.newBalance",
              )}
              placeholder={t("_entities:account.balance.placeholder")}
              {...rest}
            />
          )}
        />
        <Controller
          control={control}
          name="description"
          disabled={isLoading}
          render={({ field: { value, ...rest } }) => (
            <ParagraphInput
              id="description"
              maxLength={60}
              value={value ?? ""}
              label={t("_entities:base.description.label")}
              placeholder={t("_entities:base.description.placeholder")}
              {...rest}
            />
          )}
        />
      </FormDialog>

      {props.confirmationProps ? (
        <ConfirmationDialog {...props.confirmationProps} />
      ) : null}
    </>
  );
}
