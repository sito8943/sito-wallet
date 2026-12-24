import { useTranslation } from "react-i18next";
import type { FieldValues, Path } from "react-hook-form";

// components
import { CardCategoriesField } from "./CardCategoriesField";

// types
import type { CardExcludedCategoriesFieldPropsType } from "./types";

/** "Excluded categories" picker that keeps `excludedCategoryIds` in sync. */
export const CardExcludedCategoriesField = <TForm extends FieldValues>({
  control,
  setValue,
  options,
}: CardExcludedCategoriesFieldPropsType<TForm>) => {
  const { t } = useTranslation();

  return (
    <CardCategoriesField
      control={control}
      name={"excludedCategories" as Path<TForm>}
      options={options}
      label={t("_entities:transaction.typeResume.excludedCategories.label")}
      placeholder={t(
        "_entities:transaction.typeResume.excludedCategories.placeholder",
      )}
      afterChange={(next) =>
        (setValue as ((name: string, value: number[]) => void) | undefined)?.(
          "excludedCategoryIds",
          next.map((category) => category.id),
        )
      }
    />
  );
};
