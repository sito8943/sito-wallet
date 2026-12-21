import { useCallback, useState } from "react";
import { Link, useLocation, useNavigate, type To } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { QueryClient } from "@tanstack/react-query";

// @sito/dashboard-app
import { AppProviders, ThemeProvider } from "@sito/dashboard-app";
// @sito/dashboard
import { TranslationProvider } from "@sito/dashboard";

// components
import { SearchModal } from "components";

import { type BasicProviderPropTypes } from "./types";

// lib
import { AppRoutes, Manager, THEME_COLOR_META, THEME_STORAGE_KEY } from "lib";

import { AuthAccountPersistenceProvider } from "./AuthAccountPersistenceProvider";
import { FeatureFlagsProvider } from "./FeatureFlags/FeatureFlagsProvider";
import { ConsentProvider } from "./Consent";
import { FeatureUsageProvider } from "./FeatureUsage";
import { NotificationsProvider } from "./Notifications";
import { LocalSearchProvider } from "./LocalSearch";
import { OnlineStatusSyncProvider } from "./OnlineStatusSyncProvider";
import { ProfileLanguageSyncProvider } from "./ProfileLanguageSyncProvider";
import { DeviceRegistrationProvider } from "./DeviceRegistrationProvider";
import { QueryPersistenceProvider } from "./QueryPersistence";

// config
import { config } from "../config";

export const SitoWalletProvider = ({ children }: BasicProviderPropTypes) => {
  const authConfig = config.auth;

  const { t, i18n } = useTranslation();
  const [manager] = useState(() => new Manager());
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // `offlineFirst` still fires the first attempt while offline, so
            // the request fails and `error` gets populated. With the v5
            // default (`online`) the query stayed paused: no `error`, and
            // `isLoading` false too, which left every screen blank with no
            // message instead of rendering its error state.
            networkMode: "offlineFirst",
            retry: false,
            retryOnMount: false,
            refetchOnMount: true,
            refetchOnReconnect: false,
            refetchOnWindowFocus: false,
          },
          mutations: {
            // Same reason: a paused mutation keeps `isPending` true forever,
            // so offline submits spun without ever surfacing an error.
            networkMode: "offlineFirst",
          },
        },
      }),
  );
  const navigate = useNavigate();
  const location = useLocation();
  const navigateFn = useCallback(
    (route: string | number) => {
      // Back with no in-app history (PWA opened on a deep link): go home
      // instead of leaving the app.
      const idx = (window.history.state as { idx?: number } | null)?.idx;
      if (typeof route === "number" && route < 0 && !idx) {
        navigate(AppRoutes.home, { replace: true });
        return;
      }
      navigate(route as To);
    },
    [navigate],
  );

  return (
    <ThemeProvider
      storageKey={THEME_STORAGE_KEY}
      themeColors={THEME_COLOR_META}
    >
      <AppProviders
        config={{
          location,
          navigate: navigateFn,
          linkComponent: Link,
          searchComponent: SearchModal,
        }}
        manager={{ manager, queryClient }}
        auth={authConfig}
        // AppProviders sits above TranslationProvider, so the toast labels
        // are translated here.
        notification={{
          label: t("_accessibility:labels.notifications"),
          closeLabel: t("_accessibility:ariaLabels.closeNotification"),
        }}
      >
        <TranslationProvider t={t} language={i18n.language}>
          <QueryPersistenceProvider>
            <OnlineStatusSyncProvider>
              <AuthAccountPersistenceProvider>
                <ProfileLanguageSyncProvider>
                  <DeviceRegistrationProvider>
                    <FeatureFlagsProvider>
                      <ConsentProvider>
                        <FeatureUsageProvider>
                          <NotificationsProvider>
                            <LocalSearchProvider>
                              {children}
                            </LocalSearchProvider>
                          </NotificationsProvider>
                        </FeatureUsageProvider>
                      </ConsentProvider>
                    </FeatureFlagsProvider>
                  </DeviceRegistrationProvider>
                </ProfileLanguageSyncProvider>
              </AuthAccountPersistenceProvider>
            </OnlineStatusSyncProvider>
          </QueryPersistenceProvider>
        </TranslationProvider>
      </AppProviders>
    </ThemeProvider>
  );
};
