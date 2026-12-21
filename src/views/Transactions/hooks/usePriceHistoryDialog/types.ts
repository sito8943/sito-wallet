import type { ActionType } from "@sito/dashboard";

import type { CatalogRowDto } from "components";

import type {
  PriceHistoryDialogPropsType,
  PriceHistoryMode,
} from "../../components/PriceHistoryDialog";

export type PriceHistoryDialogStateType = Pick<
  PriceHistoryDialogPropsType,
  "open" | "targetId" | "title"
>;

export type UsePriceHistoryDialogReturnType = {
  action: (record: CatalogRowDto) => ActionType<CatalogRowDto>;
  dialog: PriceHistoryDialogPropsType;
};

export type { PriceHistoryMode };
