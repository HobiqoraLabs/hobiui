import { createIcon } from "../create-icon";

export const SearchIcon = createIcon(
  "SearchIcon",
  <>
    <circle cx="11" cy="11" r="7" />
    <path fill="none" d="m16 16 4 4" />
  </>,
  <>
    <path
      fill="currentColor"
      fillRule="evenodd"
      stroke="none"
      d="M11 3.25a7.75 7.75 0 1 0 0 15.5 7.75 7.75 0 0 0 0-15.5Zm0 3a4.75 4.75 0 1 1 0 9.5 4.75 4.75 0 0 1 0-9.5Z"
    />
    <path fill="none" strokeWidth={2.2} d="m16.2 16.2 3.8 3.8" />
  </>,
);
