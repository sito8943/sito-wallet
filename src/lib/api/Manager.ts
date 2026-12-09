import AccountClient from "./AccountClient";
import CurrencyClient from "./CurrencyClient";
import TransactionClient from "./TransactionClient";
import TransactionCategoryClient from "./TransactionCategoryClient";
import DashboardClient from "./DashboardClient";
import ProfileClient from "./ProfileClient";
import FeatureFlagClient from "./FeatureFlagClient";
import SubscriptionProviderClient from "./SubscriptionProviderClient";
import SubscriptionClient from "./SubscriptionClient";
import DebtClient from "./DebtClient";
import GoalClient from "./GoalClient";
import IncomeTargetClient from "./IncomeTargetClient";
import UserDeviceClient from "./UserDeviceClient";
import NotificationClient from "./NotificationClient";
import ProductClient from "./ProductClient";
import PurchaseProviderClient from "./PurchaseProviderClient";
import UserClient from "./UserClient";
import UserEntityConfigClient from "./UserEntityConfigClient";
import ApiKeyClient from "./ApiKeyClient";
import FeedbackClient from "./FeedbackClient";
import OAuthClient from "./OAuthClient";
import { AuthApiClient, type WalletAuthApiClient } from "./AuthApiClient";
// @sito/dashboard-app
import { IManager } from "@sito/dashboard-app";

// config
import { config } from "../../config";

export class Manager extends IManager {
  accounts: AccountClient = new AccountClient();
  currencies: CurrencyClient = new CurrencyClient();
  transactions: TransactionClient = new TransactionClient();
  transactionCategories: TransactionCategoryClient =
    new TransactionCategoryClient();
  dashboard: DashboardClient = new DashboardClient();
  profiles: ProfileClient = new ProfileClient();
  featureFlags: FeatureFlagClient = new FeatureFlagClient();
  subscriptionProviders: SubscriptionProviderClient =
    new SubscriptionProviderClient();
  subscriptions: SubscriptionClient = new SubscriptionClient();
  debts: DebtClient = new DebtClient();
  goals: GoalClient = new GoalClient();
  incomeTargets: IncomeTargetClient = new IncomeTargetClient();
  userDevices: UserDeviceClient = new UserDeviceClient();
  notifications: NotificationClient = new NotificationClient();
  products: ProductClient = new ProductClient();
  purchaseProviders: PurchaseProviderClient = new PurchaseProviderClient();
  users: UserClient = new UserClient();
  userEntityConfigs: UserEntityConfigClient = new UserEntityConfigClient();
  apiKeys: ApiKeyClient = new ApiKeyClient();
  feedback: FeedbackClient = new FeedbackClient();
  // OAuth consent and connected apps live in sito-auth.
  oauth: OAuthClient = new OAuthClient();
  // Sign-in, session, refresh and passwords live in sito-auth.
  authApi: WalletAuthApiClient = new AuthApiClient(
    config.authUrl,
    config.auth.user,
    config.auth.clientConfig,
    {
      endpoints: {
        confirmEmailFallback: "auth/email/confirm/verify",
      },
    },
  );

  constructor() {
    super(config.authUrl, config.auth.user, config.auth.clientConfig);
  }

  get TransactionCategories(): TransactionCategoryClient {
    return this.transactionCategories;
  }

  /**
   * @returns transaction
   */
  get Transactions(): TransactionClient {
    return this.transactions;
  }

  /**
   * @returns accounts
   */
  get Accounts(): AccountClient {
    return this.accounts;
  }

  /**
   * @returns currencies
   */
  get Currencies(): CurrencyClient {
    return this.currencies;
  }

  /**
   * @returns dashboard
   */
  get Dashboard(): DashboardClient {
    return this.dashboard;
  }

  /**
   * @returns profile
   */
  get Profiles(): ProfileClient {
    return this.profiles;
  }

  /**
   * @returns app feature flags client
   */
  get FeatureFlags(): FeatureFlagClient {
    return this.featureFlags;
  }

  get SubscriptionProviders(): SubscriptionProviderClient {
    return this.subscriptionProviders;
  }

  get Subscriptions(): SubscriptionClient {
    return this.subscriptions;
  }

  get Debts(): DebtClient {
    return this.debts;
  }

  get Goals(): GoalClient {
    return this.goals;
  }

  get IncomeTargets(): IncomeTargetClient {
    return this.incomeTargets;
  }

  get UserDevices(): UserDeviceClient {
    return this.userDevices;
  }

  get Notifications(): NotificationClient {
    return this.notifications;
  }

  get Products(): ProductClient {
    return this.products;
  }

  get PurchaseProviders(): PurchaseProviderClient {
    return this.purchaseProviders;
  }

  get Users(): UserClient {
    return this.users;
  }

  get UserEntityConfigs(): UserEntityConfigClient {
    return this.userEntityConfigs;
  }

  get ApiKeys(): ApiKeyClient {
    return this.apiKeys;
  }

  get Feedback(): FeedbackClient {
    return this.feedback;
  }

  get OAuth(): OAuthClient {
    return this.oauth;
  }

  get AuthApi(): WalletAuthApiClient {
    return this.authApi;
  }
}
