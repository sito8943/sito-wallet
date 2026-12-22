// @sito/dashboard-app
import { FormDialog } from "components/FormDialog";

// types
import type { AddTransactionDialogPropsType } from "../types";

// components
import { TransactionForm } from "./TransactionForm";
import { AddTransactionCategoryDialog } from "../../TransactionCategories/components";

// hooks
import { useInlineCategoryCreate } from "../hooks/useInlineCategoryCreate";

export function AddTransactionDialog(props: AddTransactionDialogPropsType) {
  const createCategory = useInlineCategoryCreate(props);

  return (
    <>
      <FormDialog mobileFullScreen {...props}>
        <TransactionForm
          {...props}
          onCreateCategory={createCategory.onCreate}
        />
      </FormDialog>
      {/* Sibling, not child: a nested form would submit the transaction too. */}
      <AddTransactionCategoryDialog {...createCategory.dialog} />
    </>
  );
}
