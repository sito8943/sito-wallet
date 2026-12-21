// @sito/dashboard-app
import { ConfirmationDialog } from "@sito/dashboard-app";
import { FormDialog } from "components/FormDialog";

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
