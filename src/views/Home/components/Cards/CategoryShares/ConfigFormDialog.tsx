import { useTranslation } from "react-i18next";

// components
import {
  CardConfigFormDialog,
  CardSelectField,
  CardToggleField,
  useMonthOptions,
} from "../ConfigDialog";

// constants
import { CATEGORY_SHARES_KEY } from "./constants";

// types
import type {
  CategorySharesFormType,
  ConfigFormDialogPropsType,
} from "./types";

const SUMMARY_KEY = "_pages:home.dashboard.monthSummary";

export const ConfigFormDialog = (
  props: ConfigFormDialogPropsType<CategorySharesFormType>,
) => {
  const { control } = props;
  const { t } = useTranslation();
  const monthOptions = useMonthOptions();

  return (
    <CardConfigFormDialog
      title={t(`${CATEGORY_SHARES_KEY}.configTitle`)}
      {...props}
    >
      <CardSelectField
        control={control}
        name="month"
        options={monthOptions}
        label={t(`${SUMMARY_KEY}.monthLabel`)}
      />
      <CardToggleField
        control={control}
        name="showMonthPicker"
        id="category-shares-show-month-picker"
        label={t(`${CATEGORY_SHARES_KEY}.showMonthPicker`)}
      />
      <CardToggleField
        control={control}
        name="byGroup"
        id="category-shares-by-group"
        label={t(`${CATEGORY_SHARES_KEY}.byGroupDefault`)}
      />
    </CardConfigFormDialog>
  );
};
