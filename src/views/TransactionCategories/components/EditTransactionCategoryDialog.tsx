// @sito/dashboard-app
import { FormDialog } from "components/FormDialog";

// types
import type { EditTransactionCategoryDialogPropsType } from "../types";

// components
import { TransactionCategoryForm } from "./TransactionCategoryForm";

export function EditTransactionCategoryDialog(
  props: EditTransactionCategoryDialogPropsType,
) {
  return (
    <FormDialog {...props}>
      <TransactionCategoryForm {...props} />
    </FormDialog>
  );
}
