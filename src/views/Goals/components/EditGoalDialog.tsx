// @sito/dashboard-app
import { FormDialog } from "components/FormDialog";

// types
import type { EditGoalDialogPropsType } from "../types";

// components
import { GoalForm } from "./GoalForm";
import { AddCurrencyDialog } from "../../Currencies/components";

// hooks
import { useInlineCurrencyCreate } from "../../Currencies/hooks";

export function EditGoalDialog(props: EditGoalDialogPropsType) {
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
        <GoalForm {...props} onCreateCurrency={createCurrency.onCreate} />
      </FormDialog>
      {/* Sibling, not child: a nested form would submit this one too. */}
      <AddCurrencyDialog {...createCurrency.dialog} />
    </>
  );
}
