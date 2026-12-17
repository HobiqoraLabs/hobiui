import { createIcon } from "../create-icon";

export const DocumentVerifiedIcon = createIcon(
  "DocumentVerifiedIcon",
  <>
    <path d="M6 3h8l4 4v14H6V3Z" />
    <path fill="none" d="M14 3v4h4M9 11h6M9 15.5l2 2 4-4" />
  </>,
  (maskId) => (
    <>
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <path
            d="M14 3v4h4M9 11h6M9 15.5l2 2 4-4"
            fill="none"
            stroke="black"
            strokeWidth={1.9}
            strokeLinecap="square"
            strokeLinejoin="miter"
            strokeMiterlimit={2.5}
          />
        </mask>
      </defs>
      <path d="M6 3h8l4 4v14H6V3Z" fill="currentColor" mask={`url(#${maskId})`} />
    </>
  ),
);
