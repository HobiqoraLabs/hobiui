import { createIcon } from "../create-icon";

export const AccessibilityIcon = createIcon(
  "AccessibilityIcon",
  <>
    <circle cx="12" cy="4.5" r="1.7" />
    <path fill="none" d="M4.5 8.5h15M12 8.5v5.3m0 0-3.5 6.7m3.5-6.7 3.5 6.7" />
  </>,
  <>
    <circle cx="12" cy="4.5" r="1.75" fill="currentColor" />
    <path fill="none" strokeWidth={2.05} d="M4.5 8.5h15M12 8.5v5.3m0 0-3.5 6.7m3.5-6.7 3.5 6.7" />
  </>,
);
