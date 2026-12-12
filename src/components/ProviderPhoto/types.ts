export type ProviderPhotoPropsType = {
  photo?: string | null;
  className?: string;
  alt?: string;
  /** Load the small avatar copy of an uploaded photo instead of the original. */
  thumbnail?: boolean;
  /** Called when the photo can't be loaded (fetch or decode error). */
  onError?: () => void;
};
