import type { FieldValues } from "react-hook-form";

// lib
import type {
  CommonTransactionCategoryDto,
  MonthSummaryCurrencyDto,
  MonthSummaryDto,
  MonthSummaryGroupDto,
  MonthSummaryPeriod,
  MonthSummarySectionDto,
  UpdateDashboardCardConfigDto,
} from "lib";
import type { DashboardCardItemPropsType } from "../types";

export type {
  ConfigFormDialogPropsType,
  DashboardCardDragHandlePropsType,
} from "../types";

export type MonthSummaryPropsType = DashboardCardItemPropsType;

export type MonthSummaryMonthChoiceType = "CURRENT" | "PREVIOUS";

export type MonthSummaryViewType = "FULL" | "CATEGORIES";

export interface MonthSummaryFormType
  extends
    Omit<UpdateDashboardCardConfigDto, "config" | "userId" | "id">,
    FieldValues {
  view: MonthSummaryViewType;
  /** Group ids (categories without parent) kept whole; empty = all. */
  groupIds: number[];
  /** Show the picker of specific categories. */
  pickCategories: boolean;
  /** Category ids that narrow the groups; empty = whole groups. */
  categoryIds: number[];
  /** Resolved from `excludedCategoryIds`; never persisted. */
  excludedCategories: CommonTransactionCategoryDto[];
  /** Categories (or groups, with their children) left out. */
  excludedCategoryIds: number[];
  /** Legacy FULL cards only: accounts show their closing in their own currency. */
  accountsInOwnCurrency: boolean;
  showFiltersAsBadge: boolean;
  /** Show the in-card month navigator and period chips. */
  showPeriodPicker: boolean;
  period: MonthSummaryPeriod;
  /** Relative to today: this month or the one before. */
  month: MonthSummaryMonthChoiceType;
}

export type StoredMonthSummaryConfigType = Partial<MonthSummaryFormType>;

export type ActiveFiltersPropsType = {
  /** Names of the picked groups, shown as badges. */
  groupNames?: string[];
  /** Names of the picked categories, shown as badges. */
  categoryNames?: string[];
  excludedCategories?: CommonTransactionCategoryDto[];
  clearExcludedCategories?: () => void;
  accountsInOwnCurrency: boolean;
  view?: MonthSummaryViewType;
  period: MonthSummaryPeriod;
  month: MonthSummaryMonthChoiceType;
  /** The in-card picker already shows the period. */
  hidePeriod?: boolean;
};

/** Month requested by the card; `month` is 1-12. */
export type MonthSummaryMonthType = {
  year: number;
  month: number;
};

export type MonthSummaryNavigatorPropsType = {
  value: MonthSummaryMonthType;
  locale: string;
  canGoNext: boolean;
  /** Defaults to true: the cards browse the past without limit */
  canGoPrevious?: boolean;
  onPrevious: () => void;
  onNext: () => void;
};

export type MonthSummaryPeriodChipsPropsType = {
  value: MonthSummaryPeriod;
  onChange: (period: MonthSummaryPeriod) => void;
};

export type MonthSummarySectionPropsType = {
  /** Without a title the section is a plain list with no heading. */
  title?: string;
  section: MonthSummarySectionDto;
  currency: MonthSummaryCurrencyDto | null;
  /** Show actual vs budget percent on groups that define a budget. */
  showBudget?: boolean;
};

export type MonthSummaryGroupRowPropsType = {
  group: MonthSummaryGroupDto;
  currency: MonthSummaryCurrencyDto | null;
  showBudget: boolean;
  /** Only group in the card: shown expanded, with no toggle. */
  alwaysOpen?: boolean;
};

export type MonthSummaryAccountsPropsType = {
  data: MonthSummaryDto;
  ownCurrency: boolean;
};

export type MonthSummaryWeeklyBarsPropsType = {
  values: number[];
  /** 0-3, or null when no week is selected. */
  selectedWeek: number | null;
};
