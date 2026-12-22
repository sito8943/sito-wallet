// @sito/dashboard-app
import { FormDialog } from "components/FormDialog";

// types
import type { EditAccountDialogPropsType } from "../types";

// components
import { AccountForm } from "./AccountForm";
import { AddCurrencyDialog } from "../../Currencies/components";

// hooks
import { useInlineCurrencyCreate } from "../../Currencies/hooks";

export function EditAccountDialog(props: EditAccountDialogPropsType) {
  const { setValue } = props;
  const createCurrency = useInlineCurrencyCreate((currency) =>
    setValue?.("currency", currency, {
      shouldDirty: true,
      shouldValidate: true,
    }),
  );

  return (
    <>
      <FormDialog {...props}>
        <AccountForm {...props} onCreateCurrency={createCurrency.onCreate} />
      </FormDialog>
      {/* Sibling, not child: a nested form would submit this one too. */}
      <AddCurrencyDialog {...createCurrency.dialog} />
    </>
  );
}
