import type { ReactElement, ReactNode } from "react";
import type { FieldValues } from "react-hook-form";
import type {
  FormDialogPropsType,
  IconButtonPropsType,
} from "@sito/dashboard-app";
import type { DashboardDto, UpdateDashboardCardConfigDto } from "lib";

export type BaseCardPropsType = {
  className?: string;
  children: ReactNode;
};

export type DashboardCardDragHandlePropsType = Omit<
  IconButtonPropsType,
  "icon"
>;

export type ConfigFormDialogPropsType<TForm extends FieldValues> = Omit<
  FormDialogPropsType<TForm>,
  "title"
>;

type Common = {
  id: number;
  userId?: number;
  title: string | null;
  /** Shown (as the placeholder) while the stored title is empty. */
  defaultTitle?: string;
  config?: string | null;
  onDelete: () => void;
  dragHandleProps?: DashboardCardDragHandlePropsType;
  className?: string;
  isBusy?: boolean;
  loadingOverlay?: boolean;
  /** Showing the previous answer while a new one loads: fades the card. */
  isRefreshing?: boolean;
  headerActions?: ReactNode;
};

export type DashboardCardItemPropsType = DashboardDto & {
  onDelete: () => void;
  dragHandleProps?: DashboardCardDragHandlePropsType;
};

type RenderFiltersArgs<TForm> = {
  formConfig: TForm;
  onSubmit: (updated: TForm) => void;
};

type ChildrenArgs<TForm> = {
  formConfig: TForm;
};

export type CardConfigOverrideType = {
  baseConfig?: string | null;
  savedConfig: string;
};

export type DashboardCardProps<TForm extends FieldValues> = Common & {
  parseFormConfig: (config?: string | null) => TForm;
  formToDto: (
    data: TForm & { userId: number; id: number },
  ) => UpdateDashboardCardConfigDto;
  /**
   * Config keys this card owns (see `mergeCardConfig`). Stored keys outside
   * this list are preserved on save; omit to only overwrite what formToDto emits.
   */
  configKeys?: readonly string[];
  onConfigSaved?: (savedConfig: string) => void;
  ConfigFormDialog: (props: ConfigFormDialogPropsType<TForm>) => ReactElement;
  renderActiveFilters?: (args: RenderFiltersArgs<TForm>) => ReactElement | null;
  shouldShowActiveFiltersBadge?: (formConfig: TForm) => boolean;
  getActiveFiltersCount?: (formConfig: TForm) => number;
  children?: (args: ChildrenArgs<TForm>) => ReactElement | null;
};
