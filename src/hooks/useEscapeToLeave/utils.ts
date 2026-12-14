/** True while a modal dialog is on screen (it owns Escape then) */
export const isModalOpen = (): boolean =>
  document.querySelector('[aria-modal="true"]') !== null;

/** Fields where Escape should only leave the field, not the page */
export const isEditableTarget = (
  target: EventTarget | null,
): target is HTMLElement =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
