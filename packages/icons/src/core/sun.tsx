import { createIcon } from "../create-icon";

export const SunIcon = createIcon(
  "SunIcon",
  <>
    <circle cx="12" cy="12" r="4" />
    <path fill="none" d="M12 3v2M12 19v2M5 5l2 2M17 17l2 2M3 12h2M19 12h2M5 19l2-2M17 7l2-2" />
  </>,
  <>
    <circle cx="12" cy="12" r="4.25" fill="currentColor" />
    <path fill="none" strokeWidth={1.9} d="M12 3v2M12 19v2M5 5l2 2M17 17l2 2M3 12h2M19 12h2M5 19l2-2M17 7l2-2" />
  </>,
);
