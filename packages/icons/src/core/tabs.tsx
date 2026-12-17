import { createIcon } from "../create-icon";

export const TabsIcon = createIcon(
  "TabsIcon",
  <>
    <rect x="3" y="4" width="18" height="16" rx="1" />
    <path fill="none" d="M3 9h18M8 4v5m6-5v5" />
  </>,
  <>
    <path fill="currentColor" d="M3 5a1 1 0 0 1 1-1h4v5H3V5Z" />
    <rect x="3" y="4" width="18" height="16" rx="1" fill="none" />
    <path fill="none" d="M3 9h18M14 4v5" />
  </>,
);
