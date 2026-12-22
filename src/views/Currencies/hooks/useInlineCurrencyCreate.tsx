import { useCallback } from "react";

// hooks
import { useAddCurrency } from "./useAddCurrency";

// utils
import { addEmptyCurrency } from "../utils";

// lib
import type { CommonCurrencyDto } from "lib";

/**
 * "Create «name»" in a currency picker inside another form: opens the add
 * currency dialog with the typed name and hands the saved currency back so the
 * form can select it. Render `<AddCurrencyDialog {...dialog} />` next to (not
 * inside) the parent form.
 */
export function useInlineCurrencyCreate(
  onCreated: (currency: CommonCurrencyDto) => void,
) {
  const dialog = useAddCurrency({ onCreated });
  const { openDialog } = dialog;

  const onCreate = useCallback(
    (name: string) =>
      openDialog({ values: { ...addEmptyCurrency, name: name.trim() } }),
    [openDialog],
  );

  return { onCreate, dialog };
}
