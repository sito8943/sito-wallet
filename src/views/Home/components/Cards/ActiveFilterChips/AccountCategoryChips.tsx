import { useTranslation } from "react-i18next";

// @sito/dashboard
import { ArrayChip, Chip } from "@sito/dashboard";

// types
import type { AccountCategoryChipsPropsType } from "./types";

/** Chips for the picked account and categories, plus the excluded ones. */
export const AccountCategoryChips = ({
  account,
  categories,
  excludedCategories,
  clearExcludedCategories,
}: AccountCategoryChipsPropsType) => {
  const { t } = useTranslation();

  return (
    <>
      {account && <Chip text={<p>{account.name}</p>} />}
      {categories.map((category) => (
        <Chip key={category.id} text={<p>{category.name}</p>} />
      ))}

      {!!excludedCategories.length && (
        <ArrayChip
          id="excludedCategories"
          text={t("_entities:transaction.typeResume.excludedCategories.label")}
          items={excludedCategories}
          onClearFilter={() => clearExcludedCategories()}
        />
      )}
    </>
  );
};
