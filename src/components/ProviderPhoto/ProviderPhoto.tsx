// lib
import { isExternalPhoto, toThumbnailPhoto } from "lib";

// components
import { Image } from "../Image";

// types
import type { ProviderPhotoPropsType } from "./types";

/**
 * External URLs load as a plain image (no auth header sent to third parties);
 * uploaded files go through the API with the session token.
 */
export function ProviderPhoto(props: ProviderPhotoPropsType) {
  const { photo, className, alt = "", thumbnail = false, onError } = props;

  if (!photo) return null;

  if (isExternalPhoto(photo))
    return (
      <img
        className={className}
        src={photo}
        alt={alt}
        loading="lazy"
        decoding="async"
        onError={() => onError?.()}
      />
    );

  return (
    <Image
      className={className}
      endpoint={thumbnail ? toThumbnailPhoto(photo) : photo}
      alt={alt}
      onLoadError={onError}
    />
  );
}
