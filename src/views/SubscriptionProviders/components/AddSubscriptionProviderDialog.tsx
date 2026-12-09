// @sito/dashboard-app
import { ConfirmationDialog, FormDialog } from "@sito/dashboard-app";

// types
import type { AddSubscriptionProviderDialogPropsType } from "../types";

// components
import { SubscriptionProviderForm } from "./SubscriptionProviderForm";

export function AddSubscriptionProviderDialog(
  props: AddSubscriptionProviderDialogPropsType,
) {
  const { counterpartConfirm, ...dialogProps } = props;
  return (
    <>
      <FormDialog {...dialogProps}>
        <SubscriptionProviderForm {...dialogProps} />
      </FormDialog>
      {counterpartConfirm && <ConfirmationDialog {...counterpartConfirm} />}
    </>
  );
}
