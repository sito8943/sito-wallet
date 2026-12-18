import type { BaseEntityDto } from "@sito/dashboard-app";
import type { TablePropsType } from "@sito/dashboard";

export type WalletTablePropsType<TRow extends BaseEntityDto> =
  TablePropsType<TRow> & {
    total: number;
  };
