// @sito/dashboard-app
import { FormDialog } from "components/FormDialog";

// types
import type { EditPurchaseProviderDialogPropsType } from "../types";

// components
import { PurchaseProviderForm } from "./PurchaseProviderForm";

export function EditPurchaseProviderDialog(
  props: EditPurchaseProviderDialogPropsType,
) {
  return (
    <FormDialog {...props}>
      <PurchaseProviderForm {...props} />
    </FormDialog>
  );
}
