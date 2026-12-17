import { createIcon } from "../create-icon";

export const TableIcon = createIcon(
  "TableIcon",
  <>
    <rect x="3" y="4" width="18" height="16" rx="1" />
    <path fill="none" d="M3 9h18M3 14h18M9 4v16m6-16v16" />
  </>,
  <>
    <path fill="currentColor" d="M3 5a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v4H3V5Z" />
    <rect x="3" y="4" width="18" height="16" rx="1" fill="none" />
    <path fill="none" d="M3 14h18M9 9v11m6-11v11" />
  </>,
);
