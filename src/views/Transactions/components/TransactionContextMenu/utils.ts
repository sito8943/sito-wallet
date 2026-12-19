import type { MouseEvent } from "react";
import type { ContextMenuPosition } from "@sito/ui";

/**
 * Where the menu opens: at the pointer, or under the element when the
 * menu comes from the keyboard (ContextMenu key / Shift+F10 report 0,0).
 */
export function getContextMenuPosition(
  event: MouseEvent<HTMLElement>,
): ContextMenuPosition {
  if (event.clientX !== 0 || event.clientY !== 0) {
    return { x: event.clientX, y: event.clientY };
  }

  const rect = event.currentTarget.getBoundingClientRect();
  return { x: rect.left, y: rect.bottom };
}

/** A long press on a touch screen, not a mouse right click. */
export function isTouchContextMenu(
  event: MouseEvent<HTMLElement>,
  lastTouchAt: number | null,
  touchWindowMs: number,
) {
  const { nativeEvent } = event;
  if ("pointerType" in nativeEvent && nativeEvent.pointerType === "touch") {
    return true;
  }

  return lastTouchAt !== null && Date.now() - lastTouchAt < touchWindowMs;
}
