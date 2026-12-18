import { classNames } from "@sito/dashboard";
import { useState } from "react";
import { useTranslation } from "react-i18next";

// @sito/dashboard-app
import { Error } from "@sito/dashboard-app";

// hooks
import { useOnlineStatus } from "hooks";

// providers
import { useTrackFeature } from "providers";

// components
import { ErrorId } from "./ErrorId";

// types
import type { QueryErrorPropsType } from "./types";

// utils
import { errorIdOf, getErrorMessageKey, toError } from "./utils";

// styles
import "./styles.css";

/**
 * Error panel for failed queries and for the route error boundaries. Replaces
 * the raw engine-specific message ("Failed to fetch", "Failed to fetch
 * dynamically imported module: ...") with copy that says what actually went
 * wrong, so a dropped connection reads as one.
 */
export const QueryError = (props: QueryErrorPropsType) => {
  const {
    error,
    message,
    compact = false,
    className,
    resetErrorBoundary,
    onRetry,
    ...rest
  } = props;
  const { t } = useTranslation();
  const isOnline = useOnlineStatus();
  const track = useTrackFeature();
  const [retried, setRetried] = useState(false);

  const normalizedError = toError(error);
  const messageKey = getErrorMessageKey(normalizedError, isOnline);

  // Support asks for the id once asking again did not help; with nothing to
  // retry there is nobody to ask again, so it shows at once.
  const errorId = errorIdOf(error);
  const canRetry = Boolean(onRetry || resetErrorBoundary);
  const showErrorId = Boolean(errorId) && (retried || !canRetry);

  const handleRetry = (retry: () => void) => () => {
    track("error.retry");
    setRetried(true);
    retry();
  };

  const panel = (
    <Error
      {...rest}
      onRetry={onRetry ? handleRetry(onRetry) : undefined}
      error={normalizedError}
      message={messageKey ? t(messageKey) : message}
      iconProps={compact ? null : undefined}
      className={classNames(compact && "query-error-compact", className)}
      resetErrorBoundary={
        resetErrorBoundary ? handleRetry(() => resetErrorBoundary()) : undefined
      }
    />
  );

  if (!showErrorId || !errorId) return panel;

  return (
    <>
      {panel}
      <ErrorId errorId={errorId} />
    </>
  );
};
