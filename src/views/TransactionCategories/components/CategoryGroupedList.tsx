import { useMemo } from "react";
import { useTranslation } from "react-i18next";

// @sito/dashboard-app
import { PrettyGrid } from "@sito/dashboard-app";

// lib
import type { TransactionCategoryDto } from "lib";
import { TransactionType } from "lib";

// types
import type { CategoryGroupedListPropsType } from "../types";

// utils
import { entriesByGroup, sectionsByType, toCategoryBlocks } from "../utils";

const GRID_CLASS = "full-grid transaction-categories-grid";

const sectionKey = (type: TransactionType) =>
  type === TransactionType.In
    ? "_pages:transactionCategories.sections.in"
    : "_pages:transactionCategories.sections.out";

/**
 * "group": each group followed by its leaves (indented), categories without
 * leaves together. "type": one flat section per type (Gastos, Ingresos).
 */
export function CategoryGroupedList(props: CategoryGroupedListPropsType) {
  const { items, mode, renderCard } = props;
  const { t } = useTranslation();

  const byType = useMemo(() => sectionsByType(items), [items]);
  const blocks = useMemo(
    () => toCategoryBlocks(entriesByGroup(items)),
    [items],
  );

  const renderGrid = (key: string, data: TransactionCategoryDto[]) => (
    <PrettyGrid<TransactionCategoryDto>
      key={key}
      data={data}
      className={GRID_CLASS}
      renderComponent={renderCard}
    />
  );

  if (mode === "type") {
    return (
      <div className="transaction-category-sections">
        {byType.map((section) => (
          <section
            key={section.type}
            className="transaction-category-section"
            aria-label={t(sectionKey(section.type))}
          >
            <h2 className="transaction-category-section-title">
              {t(sectionKey(section.type))}
            </h2>
            {renderGrid(`type-${section.type}`, section.items)}
          </section>
        ))}
      </div>
    );
  }

  return (
    <div className="transaction-category-sections">
      {blocks.map((block) =>
        block.kind === "flat" ? (
          renderGrid(`flat-${block.items[0].id}`, block.items)
        ) : (
          <div
            key={`group-${block.group.id}`}
            className="transaction-category-group"
          >
            {renderGrid(`head-${block.group.id}`, [block.group])}
            <div className="transaction-category-group-leaves">
              {renderGrid(`leaves-${block.group.id}`, block.leaves)}
            </div>
          </div>
        ),
      )}
    </div>
  );
}
