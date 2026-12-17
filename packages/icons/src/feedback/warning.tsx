import { createIcon } from "../create-icon";

export const WarningIcon = createIcon(
  "WarningIcon",
  <>
    <path d="M12 3.5 2.5 19.5h19L12 3.5Z" />
    <path fill="none" d="M12 9.5v4.2m0 2.8h.01" />
  </>,
  (maskId) => (
    <>
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <path
            d="M12 9.5v4.2m0 2.8h.01"
            fill="none"
            stroke="black"
            strokeWidth={2.15}
            strokeLinecap="square"
            strokeLinejoin="miter"
            strokeMiterlimit={2.5}
          />
        </mask>
      </defs>
      <path d="M12 3.5 2.5 19.5h19L12 3.5Z" fill="currentColor" mask={`url(#${maskId})`} />
    </>
  ),
);
