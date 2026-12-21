// @sito/dashboard-app
import { FormDialog } from "components/FormDialog";

// types
import type { AddCurrencyDialogPropsType } from "../types";

// components
import { CurrencyForm } from "./CurrencyForm";

export function AddCurrencyDialog(props: AddCurrencyDialogPropsType) {
  return (
    <FormDialog {...props}>
      <CurrencyForm {...props} />
    </FormDialog>
  );
}
