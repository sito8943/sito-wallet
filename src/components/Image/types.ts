import type { ImgHTMLAttributes, ReactNode } from "react";

export type ImagePropsType = Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  "src"
> & {
  endpoint: string;
  fallback?: ReactNode;
  baseUrl?: string;
  /** Called when the image fails to load (expired signature, 404…). */
  onLoadError?: () => void;
};
