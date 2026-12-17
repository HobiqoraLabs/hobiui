import { createIcon } from "../create-icon";

export const InputIcon = createIcon(
  "InputIcon",
  <>
    <rect x="4" y="3" width="16" height="18" rx="2" />
    <path fill="none" d="M8 8h8M8 12h5M8 16h8" />
  </>,
  (maskId) => (
    <>
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <path
            d="M8 8h8M8 12h5M8 16h8"
            fill="none"
            stroke="black"
            strokeWidth={1.9}
            strokeLinecap="square"
            strokeLinejoin="miter"
            strokeMiterlimit={2.5}
          />
        </mask>
      </defs>
      <rect x="4" y="3" width="16" height="18" rx="2" fill="currentColor" mask={`url(#${maskId})`} />
    </>
  ),
);
