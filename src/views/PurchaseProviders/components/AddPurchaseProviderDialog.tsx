// @sito/dashboard-app
import { ConfirmationDialog, FormDialog } from "@sito/dashboard-app";

// types
import type { AddPurchaseProviderDialogPropsType } from "../types";

// components
import { PurchaseProviderForm } from "./PurchaseProviderForm";

export function AddPurchaseProviderDialog(
  props: AddPurchaseProviderDialogPropsType,
) {
  const { counterpartConfirm, ...dialogProps } = props;
  return (
    <>
      <FormDialog {...dialogProps}>
        <PurchaseProviderForm {...dialogProps} />
      </FormDialog>
      {counterpartConfirm && <ConfirmationDialog {...counterpartConfirm} />}
    </>
  );
}
