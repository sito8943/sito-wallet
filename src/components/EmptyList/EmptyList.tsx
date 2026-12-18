// icons
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlus } from "@fortawesome/free-solid-svg-icons";

// @sito/ui
import { Button, EmptyState } from "@sito/ui";

// providers
import { useTrackFeature } from "providers";

// types
import type { EmptyListPropsType } from "./types";

import "./styles.css";

/**
 * First-use empty state of a list: what it holds, why it is empty and its one
 * way forward, an add button. Not for "nothing matches": that is `NoResults`.
 */
export const EmptyList = (props: EmptyListPropsType) => {
  const { title, text, actionLabel, onAction, disabled = false } = props;
  const track = useTrackFeature();

  return (
    <EmptyState
      className="empty-list"
      title={title}
      text={text}
      action={
        <Button
          variant="outlined"
          disabled={disabled}
          onClick={() => {
            track("empty.add");
            onAction();
          }}
        >
          <FontAwesomeIcon icon={faPlus} aria-hidden="true" />
          {actionLabel}
        </Button>
      }
    />
  );
};
