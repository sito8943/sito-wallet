import { useTranslation } from "react-i18next";
import { faLayerGroup, faRightLeft } from "@fortawesome/free-solid-svg-icons";

// @sito/dashboard-app
import { IconButton } from "@sito/dashboard-app";

// types
import type { CategoryListModeFabPropsType } from "../types";

/** Switches the list between by group and by In/Out; shows the current view. */
export function CategoryListModeFab(props: CategoryListModeFabPropsType) {
  const { mode, onToggle } = props;
  const { t } = useTranslation();

  // The label says what a tap does; the icon says what is on screen.
  const label = t(
    mode === "group"
      ? "_pages:transactionCategories.listMode.showByType"
      : "_pages:transactionCategories.listMode.showByGroup",
  );

  return (
    <IconButton
      type="button"
      icon={mode === "group" ? faLayerGroup : faRightLeft}
      variant="submit"
      color="primary"
      onClick={onToggle}
      aria-label={label}
      data-tooltip-id="tooltip"
      data-tooltip-content={label}
      className="category-list-mode-fab"
    />
  );
}
