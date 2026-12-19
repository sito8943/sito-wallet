import { useCallback, useMemo, useState } from "react";
import type { ContextMenuPosition } from "@sito/ui";

// providers
import { useTrackFeature } from "providers";

// types
import type {
  UseTransactionContextMenuPropsType,
  UseTransactionContextMenuReturnType,
} from "./types";

const CLOSED_POSITION: ContextMenuPosition = { x: 0, y: 0 };

/** State of the right-click menu shared by every transaction list. */
export function useTransactionContextMenu(
  props: UseTransactionContextMenuPropsType,
): UseTransactionContextMenuReturnType {
  const { onDelete } = props;
  const track = useTrackFeature();

  const [transactionId, setTransactionId] = useState<number | null>(null);
  const [position, setPosition] =
    useState<ContextMenuPosition>(CLOSED_POSITION);

  const openMenu = useCallback(
    (id: number, nextPosition: ContextMenuPosition) => {
      setTransactionId(id);
      setPosition(nextPosition);
    },
    [],
  );

  const closeMenu = useCallback(() => setTransactionId(null), []);

  const handleDelete = useCallback(() => {
    if (transactionId === null) return;
    setTransactionId(null);
    track("context_menu.transaction_delete");
    onDelete(transactionId);
  }, [onDelete, track, transactionId]);

  const menuProps = useMemo(
    () => ({
      open: transactionId !== null,
      position,
      onClose: closeMenu,
      onDelete: handleDelete,
    }),
    [closeMenu, handleDelete, position, transactionId],
  );

  return { openMenu, menuProps };
}
