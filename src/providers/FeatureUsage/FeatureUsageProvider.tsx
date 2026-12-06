// @sito/app-core
import { ConsentGatedUsageProvider } from "@sito/app-core/usage";
import type { UsageConfig } from "@sito/app-core/usage";

// lib
import { WALLET_FEATURES } from "lib";
import type { WalletFeature } from "lib";

// providers
import { useConsent } from "../Consent";

// types
import type { BasicProviderPropTypes } from "../types";

// components
import { PageUsageTracker } from "./PageUsageTracker";

// config
import { config } from "../../config";

// Module-level so the reference is stable (the tracker is rebuilt on change).
const USAGE_CONFIG: UsageConfig<WalletFeature> = {
  app: config.featureUsage.app,
  key: config.featureUsage.key,
  endpoint: config.featureUsage.url,
  features: WALLET_FEATURES,
};

/**
 * Anonymous feature usage (sito-feature-usage): counts which screens and
 * features are used, never who uses them. Off without VITE_USAGE_URL, and
 * until the user accepts it in the cookie banner.
 */
export const FeatureUsageProvider = ({ children }: BasicProviderPropTypes) => {
  const { analytics } = useConsent();

  return (
    <ConsentGatedUsageProvider
      allowed={analytics === true}
      config={USAGE_CONFIG}
    >
      <PageUsageTracker />
      {children}
    </ConsentGatedUsageProvider>
  );
};
