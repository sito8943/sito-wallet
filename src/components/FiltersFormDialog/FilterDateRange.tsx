import type { FieldValues } from "react-hook-form";
import { useTranslation } from "react-i18next";

// components
import { FilterTextField } from "./FilterTextField";

// types
import type { FilterDateRangePropsType } from "./types";

/** "Start" / "End" date pair of a filters dialog. */
export const FilterDateRange = <TForm extends FieldValues>({
  control,
  startName,
  endName,
  startId,
  endId,
  gridClassName,
}: FilterDateRangePropsType<TForm>) => {
  const { t } = useTranslation();

  return (
    <div className={gridClassName}>
      <FilterTextField
        control={control}
        name={startName}
        id={startId}
        type="date"
        label={t("_accessibility:components.table.filters.range.start")}
      />
      <FilterTextField
        control={control}
        name={endName}
        id={endId}
        type="date"
        label={t("_accessibility:components.table.filters.range.end")}
      />
    </div>
  );
};
