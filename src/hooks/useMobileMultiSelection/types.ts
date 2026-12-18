import type { BaseEntityDto } from "@sito/dashboard-app";
import type { ActionType } from "@sito/dashboard";

export interface UseMobileMultiSelectionPropsType<TRow extends BaseEntityDto> {
  items: TRow[];
  getActions: (record: TRow) => ActionType<TRow>[];
  onInteraction?: () => void;
}

export interface UseMobileMultiSelectionReturnType<TRow extends BaseEntityDto> {
  selectionMode: boolean;
  selectedCount: number;
  selectedRows: TRow[];
  multiActions: ActionType<TRow>[];
  onToggleRowSelection: (id: number) => void;
  onLongPressRow: (id: number) => void;
  onMultiActionClick: (action: ActionType<TRow>) => void;
  clearSelection: () => void;
  isSelected: (id: number) => boolean;
}
