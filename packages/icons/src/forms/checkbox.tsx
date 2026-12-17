import { createIcon } from "../create-icon";

export const CheckboxIcon = createIcon(
  "CheckboxIcon",
  <>
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <path fill="none" d="m8 12 3 3 5-5" />
  </>,
  (maskId) => (
    <>
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <path
            d="m8 12 3 3 5-5"
            fill="none"
            stroke="black"
            strokeWidth={2.2}
            strokeLinecap="square"
            strokeLinejoin="miter"
            strokeMiterlimit={2.5}
          />
        </mask>
      </defs>
      <rect x="4" y="4" width="16" height="16" rx="2" fill="currentColor" mask={`url(#${maskId})`} />
    </>
  ),
);
