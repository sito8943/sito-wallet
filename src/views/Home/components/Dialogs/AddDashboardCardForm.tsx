import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Controller } from "react-hook-form";

// @sito/dashboard
import { enumToKeyValueArray, useAuth } from "@sito/dashboard-app";
import { SelectInput } from "@sito/dashboard";

// types
import type { DashboardFormPropsType } from "../../types";

// providers
import { useFeatureFlags } from "providers";
import { isDashboardCardEnabled } from "../../utils";
import { DashboardCardType } from "lib";

export function AddDashboardCardForm(props: DashboardFormPropsType) {
  const { control, setValue, isLoading, open } = props;
  const { t } = useTranslation();
  const { account } = useAuth();
  const { isFeatureEnabled } = useFeatureFlags();
  const subscriptionsEnabled = isFeatureEnabled("subscriptionsEnabled");
  const goalsEnabled = isFeatureEnabled("goalsEnabled");

  useEffect(() => {
    if (account && setValue) setValue("userId", account?.id ?? 0);
  }, [account, setValue, open]);

  const typeOptions = useMemo(
    () => [
      ...(enumToKeyValueArray(DashboardCardType)
        ?.filter(
          ({ value }) =>
            typeof value === "number" &&
            isDashboardCardEnabled(value, {
              subscriptionsEnabled,
              goalsEnabled,
            }),
        )
        .map(({ key, value }) => ({
          id: value as number,
          name: t(`_entities:userDashboardCard.type.values.${key}`),
        })) ?? []),
    ],
    [goalsEnabled, subscriptionsEnabled, t],
  );

  return (
    <>
      <Controller
        control={control}
        render={({ field }) => <input {...field} type="hidden" />}
        name="position"
      />
      <Controller
        control={control}
        render={({ field }) => <input {...field} type="hidden" />}
        name="userId"
      />
      <Controller
        control={control}
        rules={{
          required: t("_entities:userDashboardCard.type.required"),
        }}
        name="type"
        disabled={isLoading}
        render={({ field: { value, onChange, ...rest } }) => (
          <SelectInput
            required
            options={typeOptions}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            label={t("_entities:transactionCategory.type.label")}
            {...rest}
          />
        )}
      />
    </>
  );
}
