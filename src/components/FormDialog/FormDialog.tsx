import { useState } from "react";
import { useFormState } from "react-hook-form";
import type { FieldValues } from "react-hook-form";
import { useTranslation } from "react-i18next";

// @sito/dashboard-app
import {
  ConfirmationDialog,
  FormDialog as BaseFormDialog,
} from "@sito/dashboard-app";
import type { FormDialogPropsType } from "@sito/dashboard-app";

// types
import type { GuardedFormDialogPropsType } from "./types";

const GuardedFormDialog = <TForm extends FieldValues>(
  props: GuardedFormDialogPropsType<TForm>,
) => {
  const { control, handleClose, open, closeOnBackdropClick, ...rest } = props;
  const { t } = useTranslation();
  const { isDirty } = useFormState({ control });
  const [confirmOpen, setConfirmOpen] = useState(false);

  const requestClose = () => {
    if (isDirty) setConfirmOpen(true);
    else handleClose();
  };

  return (
    <>
      <BaseFormDialog<TForm>
        {...(rest as unknown as FormDialogPropsType<TForm>)}
        control={control}
        open={open}
        closeOnBackdropClick={closeOnBackdropClick ?? true}
        handleClose={requestClose}
      />
      <ConfirmationDialog
        open={confirmOpen && open !== false}
        title={t("_accessibility:messages.discardChangesTitle")}
        handleClose={() => setConfirmOpen(false)}
        handleSubmit={() => {
          setConfirmOpen(false);
          handleClose();
        }}
      >
        <p>{t("_accessibility:messages.discardChangesText")}</p>
      </ConfirmationDialog>
    </>
  );
};

/**
 * `FormDialog` that asks before closing while the form has unsaved changes
 * (backdrop click, Escape, Cancel or close button). A clean form closes at
 * once. Without a `control` it behaves like the library dialog.
 */
export const FormDialog = <TForm extends FieldValues>(
  props: FormDialogPropsType<TForm>,
) =>
  props.control ? (
    <GuardedFormDialog {...(props as GuardedFormDialogPropsType<TForm>)} />
  ) : (
    <BaseFormDialog<TForm> {...props} />
  );
