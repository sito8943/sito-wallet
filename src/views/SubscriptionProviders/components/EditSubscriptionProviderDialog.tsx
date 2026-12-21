// @sito/dashboard-app
import { FormDialog } from "components/FormDialog";

// types
import type { EditSubscriptionProviderDialogPropsType } from "../types";

// components
import { SubscriptionProviderForm } from "./SubscriptionProviderForm";

export function EditSubscriptionProviderDialog(
  props: EditSubscriptionProviderDialogPropsType,
) {
  return (
    <FormDialog {...props}>
      <SubscriptionProviderForm {...props} />
    </FormDialog>
  );
}
