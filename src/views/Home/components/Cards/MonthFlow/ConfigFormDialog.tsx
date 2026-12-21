import { useMemo } from "react";
import { useTranslation } from "react-i18next";

// @sito/dashboard
import type { Option } from "@sito/dashboard";

// components
import {
  CardConfigFormDialog,
  CardSelectField,
  CardToggleField,
  useMonthOptions,
} from "../ConfigDialog";

// constants
import { MONTH_FLOW_KEY, MONTH_FLOW_WINDOWS } from "./constants";

// types
import type { ConfigFormDialogPropsType, MonthFlowFormType } from "./types";

export const ConfigFormDialog = (
  props: ConfigFormDialogPropsType<MonthFlowFormType>,
) => {
  const { control } = props;
  const { t } = useTranslation();

  const monthOptions = useMonthOptions();
  const windowOptions = useMemo<Option[]>(
    () =>
      MONTH_FLOW_WINDOWS.map((count) => ({
        id: count,
        value: t(`${MONTH_FLOW_KEY}.monthsOption`, { count }),
      })),
    [t],
  );

  return (
    <CardConfigFormDialog title={t(`${MONTH_FLOW_KEY}.configTitle`)} {...props}>
      <CardSelectField
        control={control}
        name="month"
        options={monthOptions}
        label={t(`${MONTH_FLOW_KEY}.lastMonthLabel`)}
      />
      <CardSelectField
        control={control}
        name="months"
        options={windowOptions}
        parse={Number}
        label={t(`${MONTH_FLOW_KEY}.monthsLabel`)}
      />
      <CardToggleField
        control={control}
        name="showMonthPicker"
        id="month-flow-show-month-picker"
        label={t(`${MONTH_FLOW_KEY}.showMonthPicker`)}
      />
    </CardConfigFormDialog>
  );
};
