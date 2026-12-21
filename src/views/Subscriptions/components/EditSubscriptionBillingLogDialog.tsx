import { FormDialog } from "components/FormDialog";

import type { EditSubscriptionBillingLogDialogPropsType } from "../types";

import { SubscriptionBillingLogForm } from "./SubscriptionBillingLogForm";

export function EditSubscriptionBillingLogDialog(
  props: EditSubscriptionBillingLogDialogPropsType,
) {
  return (
    <FormDialog {...props}>
      <SubscriptionBillingLogForm {...props} />
    </FormDialog>
  );
}
