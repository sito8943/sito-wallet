// @sito/ui
import { useDelayedFlag } from "@sito/ui";

// @sito/dashboard-app
import { Loading } from "@sito/dashboard-app";

// types
import type { DelayedLoadingPropsType } from "./types";

/**
 * `Loading` that shows only once the wait outlasts the loading delay (500 ms),
 * so a fast answer never flashes a spinner. Mount it while waiting and unmount
 * it when the answer arrives; to keep it on screen at least 200 ms once shown,
 * drive `useDelayedFlag` from the parent instead.
 */
export const DelayedLoading = (props: DelayedLoadingPropsType) => {
  const visible = useDelayedFlag(true);

  if (!visible) return null;

  return <Loading {...props} />;
};
