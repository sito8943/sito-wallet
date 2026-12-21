import { useTranslation } from "react-i18next";
import { faMagnifyingGlass, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

import { Empty } from "@sito/dashboard-app";

import type { LocalSearchNoResultsPropsType } from "./types";

/** Empty list because of a local search: shows the query and a Clear action. */
export function LocalSearchNoResults(props: LocalSearchNoResultsPropsType) {
  const { query, onClear, icon = faMagnifyingGlass } = props;
  const { t } = useTranslation();

  return (
    <Empty
      message={t("_pages:search.noResultFor", { query })}
      iconProps={{ icon }}
      action={{
        icon: <FontAwesomeIcon icon={faXmark} />,
        id: "clearSearch",
        onClick: onClear,
        tooltip: t("_pages:search.clear"),
      }}
    />
  );
}
