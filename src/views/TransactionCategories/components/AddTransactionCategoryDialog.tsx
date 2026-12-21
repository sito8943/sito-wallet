// @sito/dashboard-app
import { FormDialog } from "components/FormDialog";

// types
import type { AddTransactionCategoryDialogPropsType } from "../types";

// components
import { TransactionCategoryForm } from "./TransactionCategoryForm";

export function AddTransactionCategoryDialog(
  props: AddTransactionCategoryDialogPropsType,
) {
  return (
    <FormDialog {...props}>
      <TransactionCategoryForm {...props} />
    </FormDialog>
  );
}
