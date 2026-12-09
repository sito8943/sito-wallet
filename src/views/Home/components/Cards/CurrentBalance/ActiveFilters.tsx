// @sito/dashboard-app
import { Chip } from "@sito/dashboard-app";

// types
import type { ActiveFiltersPropsType } from "./types";

import "../styles.css";

export const ActiveFilters = (props: ActiveFiltersPropsType) => {
  const { accounts } = props;

  if (accounts.length === 0) return null;

  return (
    <div className="dashboard-card-active-filters">
      {accounts.map((account) => (
        <Chip key={account.id} text={<p>{account.name}</p>} />
      ))}
    </div>
  );
};
