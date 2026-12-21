import { useMemo } from "react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

// @sito/dashboard-app
import { PrettyGrid } from "@sito/dashboard-app";

// lib
import type { TransactionCategoryDto } from "lib";
import { TransactionType } from "lib";

// utils
import { groupCategoriesForList, toCategoryBlocks } from "../utils";

interface CategoryGroupedListPropsType {
  items: TransactionCategoryDto[];
  renderCard: (category: TransactionCategoryDto) => ReactElement;
}

const GRID_CLASS = "full-grid transaction-categories-grid";

/**
 * Categories nested under their group header: one section per type, each
 * group followed by its leaves (indented), categories without leaves together.
 */
export function CategoryGroupedList(props: CategoryGroupedListPropsType) {
  const { items, renderCard } = props;
  const { t } = useTranslation();

  const sections = useMemo(() => groupCategoriesForList(items), [items]);

  return (
    <div className="transaction-category-sections">
      {sections.map((section) => (
        <section
          key={section.type}
          className="transaction-category-section"
          aria-label={t(
            section.type === TransactionType.In
              ? "_pages:transactionCategories.sections.in"
              : "_pages:transactionCategories.sections.out",
          )}
        >
          <h2 className="transaction-category-section-title">
            {t(
              section.type === TransactionType.In
                ? "_pages:transactionCategories.sections.in"
                : "_pages:transactionCategories.sections.out",
            )}
          </h2>
          {toCategoryBlocks(section.entries).map((block) =>
            block.kind === "flat" ? (
              <PrettyGrid<TransactionCategoryDto>
                key={`flat-${block.items[0].id}`}
                data={block.items}
                className={GRID_CLASS}
                renderComponent={renderCard}
              />
            ) : (
              <div
                key={`group-${block.group.id}`}
                className="transaction-category-group"
              >
                <PrettyGrid<TransactionCategoryDto>
                  data={[block.group]}
                  className={GRID_CLASS}
                  renderComponent={renderCard}
                />
                <div className="transaction-category-group-leaves">
                  <PrettyGrid<TransactionCategoryDto>
                    data={block.leaves}
                    className={GRID_CLASS}
                    renderComponent={renderCard}
                  />
                </div>
              </div>
            ),
          )}
        </section>
      ))}
    </div>
  );
}
