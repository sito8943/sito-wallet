import type {
  CommonCurrencyDto,
  CommonProductDto,
  CommonPurchaseProviderDto,
} from "lib";

/**
 * - `product`: purchases of one product; each row names the seller.
 * - `seller`: everything bought from one seller, grouped by product.
 */
export type PriceHistoryMode = "product" | "seller";

export type PriceHistoryDialogPropsType = {
  open: boolean;
  onClose: () => void;
  mode: PriceHistoryMode;
  /** Product id (`product` mode) or seller id (`seller` mode). */
  targetId: number | null;
  title: string;
};

/** One purchase: a transaction line. */
export type PriceHistoryRowType = {
  /** Transaction line id. */
  id: number;
  transactionId: number;
  date: string | null;
  seller: CommonPurchaseProviderDto | null;
  product: CommonProductDto | null;
  currency: CommonCurrencyDto | null;
  unitPrice: number;
  quantity: number;
  total: number;
};

/** Purchases of one product, newest first. */
export type PriceHistoryGroupType = {
  productId: number;
  product: CommonProductDto | null;
  rows: PriceHistoryRowType[];
};

export type PriceHistoryRowPropsType = {
  row: PriceHistoryRowType;
  /** Shows the seller (product mode); otherwise only date and price. */
  showSeller: boolean;
  onClick: (transactionId: number) => void;
};
