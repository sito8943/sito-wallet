import type { FieldValues } from "react-hook-form";

// @sito/dashboard-app
import type { FormDialogPropsType } from "@sito/dashboard-app";
// @sito/dashboard
import type { ActionType } from "@sito/dashboard";

// lib
import type { DashboardDto } from "lib";

export interface DashboardCardPropsType extends DashboardDto {
  actions: ActionType<DashboardDto>[];
  onClick: (id: number) => void;
}

export interface DashboardFormType
  extends
    Omit<DashboardDto, "deletedAt" | "createdAt" | "updatedAt" | "user">,
    FieldValues {
  userId: number;
}

export type DashboardFormPropsType = FormDialogPropsType<DashboardFormType>;

export type AddDashboardDialogPropsType =
  FormDialogPropsType<DashboardFormType>;

export type EditDashboardDialogPropsType =
  FormDialogPropsType<DashboardFormType>;

/** Feature flags that decide which dashboard card types are available. */
export interface DashboardCardFeatures {
  subscriptionsEnabled: boolean;
  goalsEnabled: boolean;
}
