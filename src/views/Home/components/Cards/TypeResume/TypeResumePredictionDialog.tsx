import { useTranslation } from "react-i18next";

// @sito/dashboard-app
import { Dialog } from "@sito/dashboard-app";

import { TypeResumePredictionContent } from "./TypeResumePredictionContent";

// types
import type { TypeResumePredictionDialogPropsType } from "./types";

import "../styles.css";

export const TypeResumePredictionDialog = (
  props: TypeResumePredictionDialogPropsType,
) => {
  const { open, closeDialog, ...contentProps } = props;
  const { t } = useTranslation();

  return (
    <Dialog
      open={open}
      handleClose={closeDialog}
      title={t("_pages:home.dashboard.transactionTypeResume.prediction.title")}
      className="type-resume-prediction-dialog"
    >
      <TypeResumePredictionContent {...contentProps} />
    </Dialog>
  );
};
