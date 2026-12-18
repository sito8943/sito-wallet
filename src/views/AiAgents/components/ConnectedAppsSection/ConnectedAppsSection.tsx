import { useTranslation } from "react-i18next";

// @sito/dashboard-app

// components
import { QueryError } from "components";
// components
import { ConnectedAppListItem } from "../ConnectedAppListItem";

// types
import type { ConnectedAppsSectionPropsType } from "../../types";
import { DelayedLoading } from "components/DelayedLoading";

/** Apps connected over OAuth (ChatGPT, claude.ai…) with a disconnect action. */
export function ConnectedAppsSection(props: ConnectedAppsSectionPropsType) {
  const { grants, isLoading, hasError, error, onRetry, onEdit, onDisconnect } =
    props;
  const { t } = useTranslation();

  return (
    <section className="ai-agents-card ai-agents-card--wide base-border">
      <div className="ai-agents-card-heading">
        <h3 className="ai-agents-card-title">
          {t("_pages:aiAgents.apps.title")}
        </h3>
        <p className="ai-agents-muted">
          {t("_pages:aiAgents.apps.description")}
        </p>
      </div>
      {hasError ? (
        <QueryError
          error={error}
          message={t("_accessibility:errors.500")}
          onRetry={onRetry}
        />
      ) : isLoading ? (
        <div className="ai-agents-loading">
          <DelayedLoading />
        </div>
      ) : grants.length === 0 ? (
        <p className="card-empty">{t("_pages:aiAgents.apps.empty")}</p>
      ) : (
        <ul className="ai-agents-keys">
          {grants.map((grant) => (
            <ConnectedAppListItem
              key={grant.id}
              grant={grant}
              onEdit={onEdit}
              onDisconnect={onDisconnect}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
