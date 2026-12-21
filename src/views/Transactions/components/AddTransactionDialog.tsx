// @sito/dashboard-app
import { FormDialog } from "components/FormDialog";

// types
import type { AddTransactionDialogPropsType } from "../types";

// components
import { TransactionForm } from "./TransactionForm";

export function AddTransactionDialog(props: AddTransactionDialogPropsType) {
  return (
    <FormDialog mobileFullScreen {...props}>
      <TransactionForm {...props} />
    </FormDialog>
  );
}
