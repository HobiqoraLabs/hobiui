import { createIcon } from "../create-icon";

export const ButtonIcon = createIcon(
  "ButtonIcon",
  <>
    <rect x="5" y="3" width="14" height="18" rx="2" />
    <rect x="8" y="7" width="8" height="10" rx="1" />
  </>,
  <path
    fill="currentColor"
    fillRule="evenodd"
    d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2 4a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1H9Z"
  />,
);
