import type { DeleteDto } from "@sito/dashboard-app";
import type { ProfileLanguage } from "./ProfileDto";

export interface UpdateProfileDto extends DeleteDto {
  name?: string;
  language?: ProfileLanguage;
  hideDeletedEntities?: boolean;
  /** Offers the user's catalogs to other users (cloned when they use them). */
  publicCatalogs?: boolean;
  /** Hides other users' public catalogs from the user's pickers and lists. */
  hideSharedCatalogs?: boolean;
  /** Base currency id; null/absent = keep, 0 = clear. */
  baseCurrencyId?: number | null;
  /** Home prediction filters (JSON); absent = keep, "" = back to defaults. */
  predictionConfig?: string;
}
