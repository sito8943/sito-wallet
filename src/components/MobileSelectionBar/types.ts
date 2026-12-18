import type { BaseEntityDto } from "@sito/dashboard-app";
import type { ActionType } from "@sito/dashboard";

export interface MobileSelectionBarPropsType<TRow extends BaseEntityDto> {
  count: number;
  multiActions: ActionType<TRow>[];
  onActionClick: (action: ActionType<TRow>) => void;
  onCancel: () => void;
  className?: string;
}
