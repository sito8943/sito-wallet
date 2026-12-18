import {
  CHUNK_LOAD_ERROR_FRAGMENTS,
  CHUNK_LOAD_ERROR_KEY,
  NETWORK_ERROR_FRAGMENTS,
  OFFLINE_ERROR_KEY,
} from "./constants";

/**
 * An error boundary hands over whatever was thrown, not necessarily an Error.
 */
export const toError = (value: unknown): Error | null => {
  if (value instanceof Error) return value;
  if (typeof value === "string" && value.length > 0) return new Error(value);
  // API clients reject with plain `{ status, message }` objects.
  if (
    typeof value === "object" &&
    value !== null &&
    "message" in value &&
    typeof value.message === "string" &&
    value.message.length > 0
  )
    return new Error(value.message);

  return null;
};

/**
 * The server's request id for a failure, when the API client carries one.
 * `@sito/dashboard-app` rejects with `{ status, message }` (plus an optional
 * `requestId` from 0.5.6 on), so anything else yields no id.
 */
export const errorIdOf = (error: unknown): string | undefined => {
  if (typeof error !== "object" || error === null) return undefined;
  if (!("requestId" in error)) return undefined;

  const { requestId } = error;

  return typeof requestId === "string" && requestId.length > 0
    ? requestId
    : undefined;
};

const matches = (error: Error | null, fragments: string[]): boolean => {
  if (!error) return false;

  const message = error.message?.toLowerCase() ?? "";

  return fragments.some((fragment) => message.includes(fragment));
};

export const isNetworkError = (error: Error | null): boolean =>
  matches(error, NETWORK_ERROR_FRAGMENTS);

export const isChunkLoadError = (error: Error | null): boolean =>
  matches(error, CHUNK_LOAD_ERROR_FRAGMENTS);

/**
 * Picks the copy that explains the failure, or null to keep the raw message.
 * A missing chunk is checked before the generic network case: its message also
 * reads "Failed to fetch", yet while online it means a stale build, not a
 * dropped connection.
 */
export const getErrorMessageKey = (
  error: Error | null,
  isOnline: boolean,
): string | null => {
  if (!isOnline) return OFFLINE_ERROR_KEY;
  if (isChunkLoadError(error)) return CHUNK_LOAD_ERROR_KEY;
  if (isNetworkError(error)) return OFFLINE_ERROR_KEY;

  return null;
};
