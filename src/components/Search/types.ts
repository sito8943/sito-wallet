export type SearchWrapperPropsType = {
  isModal?: boolean;
  onNavigate?: () => void;
};

export type SearchInputPropsType = {
  onClick: () => void;
  searching: string;
  setSearching: (value: string) => void;
};

export type PageResultPropsType = {
  onClick?: () => void;
  path: string;
  name: string;
  time?: string;
  type?: "page" | "entity";
  detail?: string;
};

export type SearchResultType = {
  type: "page" | "entity";
} & PageResultPropsType;

export type SearchResultPropsType = {
  items: SearchResultType[];
  show?: boolean;
  recent?: SearchResultType[];
  searching: string;
  onClearRecent?: () => void;
  /** Empties the query (the "no results" Clear button). */
  onClearSearch?: () => void;
  onRecentClick?: (item: SearchResultType) => void;
  onClose: () => void;
  isLoading: boolean;
  isError?: boolean;
  isModal?: boolean;
};

export type SearchModalPropsType = {
  open: boolean;
  onClose: () => void;
};
