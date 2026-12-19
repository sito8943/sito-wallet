import { useTranslation } from "react-i18next";

// @sito/ui
import { ContextMenu, ContextMenuItem } from "@sito/ui";

// icons
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

// types
import type { TransactionContextMenuPropsType } from "./types";

/** Right-click menu of a transaction card (portaled above dialogs). */
export const TransactionContextMenu = (
  props: TransactionContextMenuPropsType,
) => {
  const { open, position, onClose, onDelete } = props;
  const { t } = useTranslation();

  return (
    <ContextMenu
      open={open}
      position={position}
      onClose={onClose}
      ariaLabel={t("_pages:transactions.contextMenu.label")}
    >
      <ContextMenuItem
        color="error"
        leading={<FontAwesomeIcon icon={faTrash} />}
        onClick={onDelete}
      >
        {t("_pages:transactions.contextMenu.delete")}
      </ContextMenuItem>
    </ContextMenu>
  );
};
