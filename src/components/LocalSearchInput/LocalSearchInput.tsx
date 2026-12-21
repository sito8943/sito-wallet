import { useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";

// icons
import { faMagnifyingGlass, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

// @sito/dashboard
import { TextInput } from "@sito/dashboard";
import { IconButton } from "@sito/dashboard-app";

// providers
import { useRegisterLocalSearch } from "providers";

import type { LocalSearchInputPropsType } from "./types";
import { getFindHotkeyLabel } from "./utils";

import "./styles.css";

/**
 * Search field of one view. While mounted, Cmd/Ctrl+F focuses it instead of
 * opening the global search. Escape clears it.
 */
export function LocalSearchInput(props: LocalSearchInputPropsType) {
  const { value, onChange, placeholder, className } = props;
  const { t } = useTranslation();
  const inputRef = useRef<HTMLInputElement>(null);

  const focus = useCallback(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  useRegisterLocalSearch(focus);

  return (
    <div
      role="search"
      className={["local-search", className].filter(Boolean).join(" ")}
    >
      <TextInput
        ref={inputRef}
        type="search"
        value={value}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape" && value) {
            event.preventDefault();
            onChange("");
          }
        }}
        inputClassName="local-search__control"
      >
        <FontAwesomeIcon
          icon={faMagnifyingGlass}
          className="local-search__icon"
        />
      </TextInput>
      {value ? (
        <IconButton
          type="button"
          icon={faXmark}
          className="local-search__clear"
          aria-label={t("_pages:search.clear")}
          onClick={() => {
            onChange("");
            focus();
          }}
        />
      ) : (
        <kbd className="local-search__hotkey" aria-hidden="true">
          {getFindHotkeyLabel()}
        </kbd>
      )}
    </div>
  );
}
