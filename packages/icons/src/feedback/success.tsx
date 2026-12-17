import { createIcon } from "../create-icon";

export const SuccessIcon = createIcon(
  "SuccessIcon",
  <>
    <circle cx="12" cy="12" r="9" />
    <path fill="none" d="m8.5 12.2 2.4 2.4 4.8-5" />
  </>,
  (maskId) => (
    <>
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <path
            d="m8.5 12.2 2.4 2.4 4.8-5"
            fill="none"
            stroke="black"
            strokeWidth={2.2}
            strokeLinecap="square"
            strokeLinejoin="miter"
            strokeMiterlimit={2.5}
          />
        </mask>
      </defs>
      <circle cx="12" cy="12" r="9" fill="currentColor" mask={`url(#${maskId})`} />
    </>
  ),
);
