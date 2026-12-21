import { FormDialog } from "components/FormDialog";

import type { AddSubscriptionBillingLogDialogPropsType } from "../types";

import { SubscriptionBillingLogForm } from "./SubscriptionBillingLogForm";

export function AddSubscriptionBillingLogDialog(
  props: AddSubscriptionBillingLogDialogPropsType,
) {
  return (
    <FormDialog {...props}>
      <SubscriptionBillingLogForm {...props} />
    </FormDialog>
  );
}
