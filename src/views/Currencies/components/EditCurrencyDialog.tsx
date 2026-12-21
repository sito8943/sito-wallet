// @sito/dashboard-app
import { FormDialog } from "components/FormDialog";

// types
import type { EditCurrencyDialogPropsType } from "../types";

// components
import { CurrencyForm } from "./CurrencyForm";

export function EditCurrencyDialog(props: EditCurrencyDialogPropsType) {
  return (
    <FormDialog {...props}>
      <CurrencyForm {...props} />
    </FormDialog>
  );
}
