import { useTranslation } from "react-i18next";

// @sito/dashboard
import { Chip } from "@sito/dashboard";

// types
import type { ActiveFiltersPropsType } from "./types";

import "../styles.css";

export const ActiveFilters = (props: ActiveFiltersPropsType) => {
  const { accounts, preset } = props;
  const { t } = useTranslation();

  return (
    <div className="dashboard-card-active-filters">
      {accounts.map((account) => (
        <Chip key={account.id} text={<p>{account.name}</p>} />
      ))}
      <Chip
        text={
          <p>{t(`_pages:home.dashboard.balanceHistory.presets.${preset}`)}</p>
        }
      />
    </div>
  );
};
