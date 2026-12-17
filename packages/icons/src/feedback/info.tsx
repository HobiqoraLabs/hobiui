import { createIcon } from "../create-icon";

export const InfoIcon = createIcon(
  "InfoIcon",
  <>
    <circle cx="12" cy="12" r="9" />
    <path fill="none" d="M12 11.5v4.5m0-8h.01" />
  </>,
  (maskId) => (
    <>
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <path
            d="M12 11.5v4.5m0-8h.01"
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
