import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import type { IconButtonPropsType } from "@sito/dashboard-app";

import type { TransactionTypeResumeDto } from "lib";
import type {
  TypeResumePredictionType,
  TypeResumeTypeFormType,
} from "../../components/Cards/TypeResume/types";

/** Home's prediction: its filters and what the shared batch returned for them. */
export type HomePredictionType = {
  config: TypeResumeTypeFormType;
  primary?: TransactionTypeResumeDto;
  opposite?: TransactionTypeResumeDto;
  prediction: TypeResumePredictionType | null;
  isLoading: boolean;
};

export type QuickActionsPropsType = {
  /** Null until the profile (and, without saved filters, the categories) load. */
  prediction: HomePredictionType | null;
};

export type QuickActionType = {
  id: string;
  icon: IconDefinition;
  label: string;
  color?: IconButtonPropsType["color"];
  disabled?: boolean;
  onClick: () => void;
};

export type HomePredictionDialogPropsType = {
  open: boolean;
  closeDialog: () => void;
  prediction: HomePredictionType;
};
