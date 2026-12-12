export const PHOTO_ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

/** Mirrors the backend limit in `ProviderPhotoManager`. */
export const PHOTO_MAX_SIZE_BYTES = 5 * 1024 * 1024;

/** Asks the API for the avatar-sized copy of an uploaded photo. */
export const PHOTO_THUMB_QUERY = "size=thumb";
