import { useTranslation } from "react-i18next";
import { faCheck, faXmark } from "@fortawesome/free-solid-svg-icons";

// @sito/dashboard-app
import { IconButton } from "@sito/dashboard-app";

// types
import type { PickModeFabsPropsType } from "../types";

/** Confirm / cancel while picking categories on screen. */
export function PickModeFabs(props: PickModeFabsPropsType) {
  const { count, onConfirm, onCancel } = props;
  const { t } = useTranslation();

  return (
    <div className="pick-mode-fabs">
      <p className="pick-mode-fabs__hint" aria-live="polite">
        {t("_pages:transactionCategories.move.picking", { count })}
      </p>
      <IconButton
        type="button"
        icon={faXmark}
        variant="submit"
        color="error"
        onClick={onCancel}
        aria-label={t("_pages:transactionCategories.move.cancelPick")}
        className="pick-mode-fabs__button"
      />
      <IconButton
        type="button"
        icon={faCheck}
        variant="submit"
        color="primary"
        disabled={count === 0}
        onClick={onConfirm}
        aria-label={t("_pages:transactionCategories.move.confirmPick")}
        className="pick-mode-fabs__button"
      />
    </div>
  );
}
