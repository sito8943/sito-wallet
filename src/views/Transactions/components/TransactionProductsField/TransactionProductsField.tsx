import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useFieldArray, useFormState, useWatch } from "react-hook-form";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPencil, faPlus } from "@fortawesome/free-solid-svg-icons";

// @sito/dashboard
import { Button } from "@sito/dashboard";

// components
import { TransactionProductsDialog } from "../TransactionProductsDialog";

// lib
import { formatAmount } from "lib";

// utils
import {
  getTransactionProductsAmount,
  getTransactionProductsTotal,
  isTransactionProductComplete,
} from "../../utils";

// types
import type { TransactionProductsFieldPropsType } from "./types";

import "./styles.css";

/**
 * Products summary inside the transaction form. The rows are edited in their
 * own dialog so a long list doesn't stretch the form; the field array lives
 * here because this component is always mounted.
 */
export function TransactionProductsField(
  props: TransactionProductsFieldPropsType,
) {
  const { control, setValue, isLoading } = props;
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);

  const { fields, append, remove } = useFieldArray({
    control,
    name: "products",
    rules: {
      validate: (items) =>
        items.every(isTransactionProductComplete) ||
        t("_entities:transaction.products.incomplete"),
    },
  });

  const watchedProducts = useWatch({ control, name: "products" });
  const total = getTransactionProductsTotal(watchedProducts);
  const { errors, dirtyFields, isSubmitted } = useFormState({
    control,
    name: "products",
  });
  // The field array validates on every append, so a just-added empty row
  // would flag the list at once. Only warn after trying to save.
  const hasError = isSubmitted && !!errors.products;

  // Once the user touches the products, their total drives the amount. Not
  // before: loading a transaction to edit must keep its stored amount.
  const productsDirty = !!dirtyFields.products;
  const amount = getTransactionProductsAmount(watchedProducts);
  useEffect(() => {
    if (!productsDirty || fields.length === 0) return;
    setValue?.("amount", amount, { shouldDirty: true, shouldValidate: true });
  }, [amount, productsDirty, fields.length, setValue]);

  return (
    <div className="transaction-products">
      <div className="transaction-products-info">
        <span className="transaction-products-title">
          {t("_entities:transaction.products.label")}
        </span>
        <span className="transaction-products-summary">
          {fields.length
            ? t("_entities:transaction.products.count", {
                count: fields.length,
              })
            : t("_entities:transaction.products.empty")}
        </span>
        {fields.length > 0 && (
          <span className="transaction-products-summary">
            {t("_entities:transaction.products.summaryTotal", {
              total: formatAmount(total, i18n.language),
            })}
          </span>
        )}
        {hasError && (
          <span className="transaction-products-error">
            {t("_entities:transaction.products.incomplete")}
          </span>
        )}
      </div>
      <Button
        type="button"
        variant="outlined"
        disabled={isLoading}
        onClick={() => setOpen(true)}
      >
        <FontAwesomeIcon icon={fields.length ? faPencil : faPlus} />{" "}
        {t(
          fields.length
            ? "_entities:transaction.products.edit"
            : "_entities:transaction.products.add",
        )}
      </Button>
      <TransactionProductsDialog
        open={open}
        onClose={() => setOpen(false)}
        control={control}
        setValue={setValue}
        isLoading={isLoading}
        fields={fields}
        append={append}
        remove={remove}
      />
    </div>
  );
}
