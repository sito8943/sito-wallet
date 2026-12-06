// @sito/app-core
import { createUseTrackFeature } from "@sito/app-core/usage";

// lib
import type { WalletFeature } from "lib";

/** `const track = useTrackFeature(); track("page.home")`: typed to the wallet catalogue. */
export const useTrackFeature = createUseTrackFeature<WalletFeature>();
