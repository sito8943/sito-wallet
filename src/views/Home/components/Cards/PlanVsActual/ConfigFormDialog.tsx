import { useTranslation } from "react-i18next";

// components
import {
  CardConfigFormDialog,
  CardSelectField,
  CardToggleField,
  useMonthOptions,
} from "../ConfigDialog";

// constants
import { PLAN_VS_ACTUAL_KEY } from "./constants";

// types
import type { ConfigFormDialogPropsType, PlanVsActualFormType } from "./types";

const SUMMARY_KEY = "_pages:home.dashboard.monthSummary";

export const ConfigFormDialog = (
  props: ConfigFormDialogPropsType<PlanVsActualFormType>,
) => {
  const { control } = props;
  const { t } = useTranslation();
  const monthOptions = useMonthOptions();

  return (
    <CardConfigFormDialog
      title={t(`${PLAN_VS_ACTUAL_KEY}.configTitle`)}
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
        id="plan-vs-actual-show-month-picker"
        label={t(`${PLAN_VS_ACTUAL_KEY}.showMonthPicker`)}
      />
    </CardConfigFormDialog>
  );
};
