// @sito/dashboard-app
import { ConfirmationDialog } from "@sito/dashboard-app";
import { FormDialog } from "components/FormDialog";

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
