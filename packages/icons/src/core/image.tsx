import { createIcon } from "../create-icon";

export const ImageIcon = createIcon(
  "ImageIcon",
  <>
    <rect x="3" y="4" width="18" height="16" rx="1" />
    <circle cx="8" cy="9" r="1" />
    <path fill="none" d="m4 17 5-5 3 3 3-4 5 6" />
  </>,
  (maskId) => (
    <>
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <circle cx="8" cy="9" r="1.5" fill="black" stroke="none" />
          <path
            d="m4 17 5-5 3 3 3-4 5 6"
            fill="none"
            stroke="black"
            strokeWidth={1.9}
            strokeLinecap="square"
            strokeLinejoin="miter"
            strokeMiterlimit={2.5}
          />
        </mask>
      </defs>
      <rect x="3" y="4" width="18" height="16" rx="1" fill="currentColor" mask={`url(#${maskId})`} />
    </>
  ),
);
