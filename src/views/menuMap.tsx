import { t } from "i18next";

// @sito/dashboard-app
import type { FeatureEnabledFn, MenuItemType } from "@sito/dashboard-app";
import {
  filterMenuByFeatureFlags,
  normalizeMenuDividers,
} from "@sito/dashboard-app";

// icons
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCoins,
  faCreditCard,
  faHome,
  faCircleInfo,
  faRightFromBracket,
  faRightToBracket,
  faCookieBite,
  faShieldHalved,
  faScroll,
  faCubes,
  faTags,
  faFileInvoice,
  faUser,
  faUsers,
  faRepeat,
  faBell,
  faHandHoldingDollar,
  faBullseye,
  faRobot,
  faCommentDots,
} from "@fortawesome/free-solid-svg-icons";

// lib
import { AppRoutes, isAdminSession } from "lib";
import type { FeatureFlagKey } from "lib";

export enum MenuKeys {
  Home = "home",
  Transactions = "transactions",
  Products = "products",
  PurchaseProviders = "purchaseProviders",
  Notifications = "notifications",
  TransactionCategories = "transactionCategories",
  Subscriptions = "subscriptions",
  Debts = "debts",
  Goals = "goals",
  Accounts = "accounts",
  Currencies = "currencies",
  Movements = "movements",
  Users = "users",
  Feedback = "feedback",
  SignOut = "signOut",
  SignIn = "auth.signIn",
  Profile = "profile",
  AiAgents = "aiAgents",
  About = "about",
  CookiesPolicy = "cookiesPolicy",
  TermsAndConditions = "termsAndConditions",
  PrivacyPolicy = "privacyPolicy",
}

const getMenuMap = (): MenuItemType<MenuKeys>[] => [
  {
    page: MenuKeys.Home,
    path: AppRoutes.home,
    icon: <FontAwesomeIcon icon={faHome} />,
  },
  {
    page: MenuKeys.Transactions,
    path: AppRoutes.transactions,
    icon: <FontAwesomeIcon icon={faFileInvoice} />,
  },
  {
    page: MenuKeys.Products,
    path: AppRoutes.products,
    auth: true,
    icon: <FontAwesomeIcon icon={faCubes} />,
    // Sellers live under Products, like providers under Subscriptions.
    children: [
      {
        id: "purchaseProviders",
        label: t("_pages:purchaseProviders.title"),
        path: AppRoutes.purchaseProviders,
      },
    ],
  },
  {
    page: MenuKeys.Notifications,
    path: AppRoutes.notifications,
    auth: true,
    icon: <FontAwesomeIcon icon={faBell} />,
  },
  {
    page: MenuKeys.TransactionCategories,
    path: AppRoutes.transactionCategories,
    icon: <FontAwesomeIcon icon={faTags} />,
  },
  {
    page: MenuKeys.Subscriptions,
    path: AppRoutes.subscriptions,
    icon: <FontAwesomeIcon icon={faRepeat} />,
    children: [
      {
        id: "subscriptionProviders",
        label: t("_pages:subscriptions.providers.title"),
        path: AppRoutes.subscriptionProviders,
      },
    ],
  },
  {
    page: MenuKeys.Debts,
    path: AppRoutes.debts,
    icon: <FontAwesomeIcon icon={faHandHoldingDollar} />,
  },
  {
    page: MenuKeys.Goals,
    path: AppRoutes.goals,
    icon: <FontAwesomeIcon icon={faBullseye} />,
  },
  {
    page: MenuKeys.Accounts,
    path: AppRoutes.accounts,
    icon: <FontAwesomeIcon icon={faCreditCard} />,
  },
  {
    page: MenuKeys.Currencies,
    path: AppRoutes.currencies,
    icon: <FontAwesomeIcon icon={faCoins} />,
  },
  { type: "divider" },
  {
    page: MenuKeys.Users,
    path: AppRoutes.users,
    auth: true,
    access: (account) => isAdminSession(account),
    icon: <FontAwesomeIcon icon={faUsers} />,
  },
  {
    page: MenuKeys.Feedback,
    path: AppRoutes.feedback,
    auth: true,
    access: (account) => isAdminSession(account),
    icon: <FontAwesomeIcon icon={faCommentDots} />,
  },
  { type: "divider", access: (account) => isAdminSession(account) },
  {
    page: MenuKeys.About,
    path: AppRoutes.about,
    icon: <FontAwesomeIcon icon={faCircleInfo} />,
  },
  {
    page: MenuKeys.TermsAndConditions,
    path: AppRoutes.termsAndConditions,
    icon: <FontAwesomeIcon icon={faScroll} />,
  },
  {
    page: MenuKeys.CookiesPolicy,
    path: AppRoutes.cookiesPolicy,
    icon: <FontAwesomeIcon icon={faCookieBite} />,
  },
  {
    page: MenuKeys.PrivacyPolicy,
    path: AppRoutes.privacyPolicy,
    icon: <FontAwesomeIcon icon={faShieldHalved} />,
  },
  { type: "divider" },
  {
    page: MenuKeys.Profile,
    path: AppRoutes.profile,
    auth: true,
    icon: <FontAwesomeIcon icon={faUser} />,
  },
  {
    page: MenuKeys.AiAgents,
    path: AppRoutes.aiAgents,
    auth: true,
    icon: <FontAwesomeIcon icon={faRobot} />,
  },
  {
    page: MenuKeys.SignOut,
    path: AppRoutes.signOut,
    auth: true,
    icon: <FontAwesomeIcon icon={faRightFromBracket} />,
  },
  {
    page: MenuKeys.SignIn,
    path: AppRoutes.signIn,
    auth: false,
    icon: <FontAwesomeIcon icon={faRightToBracket} />,
  },
];

const menuFeatureDependencies: Partial<Record<MenuKeys, FeatureFlagKey>> = {
  [MenuKeys.Transactions]: "transactionsEnabled",
  [MenuKeys.TransactionCategories]: "transactionCategoriesEnabled",
  [MenuKeys.Subscriptions]: "subscriptionsEnabled",
  [MenuKeys.Debts]: "debtsEnabled",
  [MenuKeys.Goals]: "goalsEnabled",
  [MenuKeys.Accounts]: "accountsEnabled",
  [MenuKeys.Currencies]: "currenciesEnabled",
};

export const getFeatureFilteredMenuMap = (
  isFeatureEnabled: FeatureEnabledFn<FeatureFlagKey>,
  language?: string,
): MenuItemType<MenuKeys>[] => {
  void language;

  const filtered = filterMenuByFeatureFlags(
    getMenuMap(),
    isFeatureEnabled,
    menuFeatureDependencies,
  );

  return normalizeMenuDividers(filtered);
};
