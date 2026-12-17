import { createIcon } from "../create-icon";

export const AshokaChakraIcon = createIcon(
  "AshokaChakraIcon",
  <>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="2.25" />
    <path fill="none" d="M12 3.2v6.5M12 14.3v6.5M3.2 12h6.5M14.3 12h6.5" />
    <path fill="none" d="M5.8 5.8l4.5 4.5M13.7 13.7l4.5 4.5M18.2 5.8l-4.5 4.5M10.3 13.7l-4.5 4.5" />
  </>,
  <>
    <path
      fill="currentColor"
      fillRule="evenodd"
      stroke="none"
      d="M12 2.25a9.75 9.75 0 1 0 0 19.5 9.75 9.75 0 0 0 0-19.5Zm0 3a6.75 6.75 0 1 1 0 13.5 6.75 6.75 0 0 1 0-13.5Z"
    />
    <circle cx="12" cy="12" r="2.75" fill="currentColor" stroke="none" />
    <path fill="none" d="M12 4.5v5M12 14.5v5M4.5 12h5M14.5 12h5" />
    <path fill="none" d="M6.7 6.7l3.6 3.6M13.7 13.7l3.6 3.6M17.3 6.7l-3.6 3.6M10.3 13.7l-3.6 3.6" />
  </>,
);
