import { useState } from "react";

// config
import { config } from "../../config";

// utils
import { resolveImageUrl } from "./utils";

// types
import type { ImagePropsType } from "./types";

/**
 * API photos come as signed URLs, so a plain `<img>` is enough: no token, the
 * browser caches them and only loads the ones near the viewport.
 */
export const Image = (props: ImagePropsType) => {
  const {
    endpoint,
    fallback = null,
    baseUrl,
    onLoadError,
    onError,
    loading = "lazy",
    decoding = "async",
    ...rest
  } = props;

  const src = endpoint.length
    ? resolveImageUrl(endpoint, baseUrl ?? config.apiUrl)
    : null;
  // Keyed by URL so a new (re-signed) URL gets a fresh attempt.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) return <>{fallback}</>;

  return (
    <img
      {...rest}
      src={src}
      loading={loading}
      decoding={decoding}
      onError={(event) => {
        setFailedSrc(src);
        onError?.(event);
        onLoadError?.();
      }}
    />
  );
};
