import { useTranslation } from "react-i18next";
import { Controller, useWatch } from "react-hook-form";

// @sito/dashboard
import { State, TextInput } from "@sito/dashboard";

// lib
import {
  REWARDS_MULTIPLIER_MAX,
  REWARDS_MULTIPLIER_MIN,
  Tables,
  calculateRewardsPoints,
  isRewardsMultiplierValid,
  parseNullableNumber,
} from "lib";

// components
import { FieldWithInfo } from "../../../../components/FieldWithInfo";
import { getRewardsPointsLabel } from "../TransactionRewardsPoints";

// types
import type { TransactionRewardsFieldPropsType } from "./types";

// utils
import { earnsRewards } from "./utils";

/**
 * Points multiplier of a card promotion (e.g. 15x) with the points the
 * transaction will earn. Hidden when it earns none.
 */
export function TransactionRewardsField(
  props: TransactionRewardsFieldPropsType,
) {
  const { control, accounts, isLoading } = props;
  const { t, i18n } = useTranslation();

  const [account, categories, date, amount, multiplier, savedPoints] = useWatch(
    {
      control,
      name: [
        "account",
        "categories",
        "date",
        "amount",
        "rewardsMultiplier",
        "rewardsPoints",
      ],
    },
  );

  // The form's account may come from another endpoint, without the rule.
  const card = accounts.find(({ id }) => id === account?.id);
  const rule = card?.rewardsRule;
  if (!rule || !earnsRewards({ rule, categories, date, savedPoints }))
    return null;

  const pointsLabel = getRewardsPointsLabel(
    t,
    i18n.language,
    calculateRewardsPoints(
      rule,
      parseNullableNumber(amount) ?? 0,
      parseNullableNumber(multiplier),
    ),
    card?.rewardsName,
  );

  return (
    <FieldWithInfo info={t("_entities:transaction.rewardsMultiplier.info")}>
      <Controller
        control={control}
        name="rewardsMultiplier"
        disabled={isLoading}
        rules={{
          validate: (value) =>
            isRewardsMultiplierValid(value) ||
            t("_entities:transaction.rewardsMultiplier.invalid", {
              min: REWARDS_MULTIPLIER_MIN,
              max: REWARDS_MULTIPLIER_MAX,
            }),
        }}
        render={({ field: { value, ...rest }, fieldState: { error } }) => (
          <TextInput
            id="rewardsMultiplier"
            type="number"
            step="any"
            value={value ?? ""}
            autoComplete={`${Tables.Transactions}-rewards-multiplier`}
            label={t("_entities:transaction.rewardsMultiplier.label")}
            placeholder={t(
              "_entities:transaction.rewardsMultiplier.placeholder",
            )}
            state={error ? State.error : State.default}
            helperText={error?.message ?? pointsLabel}
            {...rest}
          />
        )}
      />
    </FieldWithInfo>
  );
}
