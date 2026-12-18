import { classNames } from "@sito/dashboard";
import { useTranslation } from "react-i18next";

// @sito/ui
import { useCopyText } from "@sito/ui";

// providers
import { useTrackFeature } from "providers";

// types
import type { ErrorIdPropsType } from "./types";

import "./styles.css";

/** The id support asks for, with a button that copies it. */
export const ErrorId = (props: ErrorIdPropsType) => {
  const { errorId, className } = props;
  const { t } = useTranslation();
  const track = useTrackFeature();
  const { status, copy } = useCopyText(errorId);

  const copyLabel =
    status === "copied"
      ? t("_accessibility:messages.copied")
      : status === "failed"
        ? t("_accessibility:messages.copyFailed")
        : t("_accessibility:errors.copyId");

  return (
    <p className={classNames("error-id", className)}>
      <span>
        {t("_accessibility:errors.id")}: <code>{errorId}</code>
      </span>
      <button
        type="button"
        className="error-id__copy"
        onClick={() => {
          track("error.copy_id");
          void copy();
        }}
      >
        {copyLabel}
      </button>
    </p>
  );
};
