import { createIcon } from "../create-icon";

export const RadioIcon = createIcon(
  "RadioIcon",
  <>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="3" />
  </>,
  <>
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 3.75a5.25 5.25 0 1 1 0 10.5 5.25 5.25 0 0 1 0-10.5Z"
    />
    <circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none" />
  </>,
);
