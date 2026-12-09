import { useMemo } from "react";
import { useTranslation } from "react-i18next";

// @sito/dashboard-app
import { Page } from "@sito/dashboard-app";

// hooks
import {
  ApiKeysQueryKeys,
  useApiKeysList,
  useMobileNavbar,
  useOAuthGrantsList,
} from "hooks";

// lib
import { filterMcpGrants, getMcpUrl } from "lib";

// components
import {
  ApiKeysSection,
  CodeSnippet,
  ConnectedAppsSection,
  CreateApiKeyDialog,
  CreatedApiKeyDialog,
  DisconnectAppDialog,
  EditApiKeyDialog,
  EditConnectedAppDialog,
  McpIntro,
  McpSetupInstructions,
  RevokeApiKeyDialog,
} from "./components";

// hooks
import {
  useCreateApiKeyDialog,
  useDisconnectAppDialog,
  useEditApiKeyDialog,
  useEditConnectedAppDialog,
  useRevokeApiKeyDialog,
} from "./hooks";

// config
import { config } from "../../config";

import "./styles.css";

const MCP_URL = getMcpUrl(config.apiUrl);

/**
 * Personal API keys, apps connected over OAuth and setup instructions to
 * connect AI agents (MCP).
 */
export function AiAgents() {
  const { t } = useTranslation();
  const title = t("_pages:aiAgents.title");

  const apiKeysQuery = useApiKeysList();
  const createApiKey = useCreateApiKeyDialog();
  const editApiKey = useEditApiKeyDialog();
  const revokeApiKey = useRevokeApiKeyDialog();
  const grantsQuery = useOAuthGrantsList();
  const disconnectApp = useDisconnectAppDialog();
  const editApp = useEditConnectedAppDialog();

  // sito-auth lists the grants of every Sito app: keep this wallet's only.
  const walletGrants = useMemo(
    () => filterMcpGrants(grantsQuery.data ?? [], MCP_URL),
    [grantsQuery.data],
  );

  useMobileNavbar(title);

  return (
    <Page
      showBackButton
      title={title}
      queryKey={ApiKeysQueryKeys.all().queryKey}
    >
      <div className="ai-agents-view">
        <McpIntro />
        <ApiKeysSection
          apiKeys={apiKeysQuery.data ?? []}
          isLoading={apiKeysQuery.isLoading}
          hasError={!!apiKeysQuery.error}
          error={apiKeysQuery.error}
          onRetry={() => void apiKeysQuery.refetch()}
          onCreate={() => createApiKey.openDialog()}
          onEdit={editApiKey.openForKey}
          onRevoke={revokeApiKey.openForKey}
        />
        <ConnectedAppsSection
          grants={walletGrants}
          isLoading={grantsQuery.isLoading}
          hasError={!!grantsQuery.error}
          error={grantsQuery.error}
          onRetry={() => void grantsQuery.refetch()}
          onEdit={editApp.openForGrant}
          onDisconnect={disconnectApp.openForGrant}
        />
        <section className="ai-agents-card ai-agents-card--wide base-border">
          <h3 className="ai-agents-card-title">
            {t("_pages:aiAgents.setup.title")}
          </h3>
          <p className="ai-agents-text">
            {t("_pages:aiAgents.setup.description")}
          </p>
          <CodeSnippet
            code={MCP_URL}
            label={t("_pages:aiAgents.setup.urlLabel")}
            copyLabel={t("_pages:aiAgents.setup.copyUrl")}
            wrap
          />
          <McpSetupInstructions mcpUrl={MCP_URL} />
        </section>
      </div>
      <CreateApiKeyDialog {...createApiKey} />
      <CreatedApiKeyDialog
        createdKey={createApiKey.createdKey}
        mcpUrl={MCP_URL}
        handleClose={createApiKey.clearCreatedKey}
      />
      <EditApiKeyDialog {...editApiKey} />
      <RevokeApiKeyDialog {...revokeApiKey} />
      <EditConnectedAppDialog {...editApp} />
      <DisconnectAppDialog {...disconnectApp} />
    </Page>
  );
}
