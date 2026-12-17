import { createIcon } from "../create-icon";

export const SelectIcon = createIcon(
  "SelectIcon",
  <>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path fill="none" d="m8 10 4 4 4-4" />
  </>,
  (maskId) => (
    <>
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <path
            d="m8 10 4 4 4-4"
            fill="none"
            stroke="black"
            strokeWidth={2.1}
            strokeLinecap="square"
            strokeLinejoin="miter"
            strokeMiterlimit={2.5}
          />
        </mask>
      </defs>
      <rect x="3" y="5" width="18" height="14" rx="2" fill="currentColor" mask={`url(#${maskId})`} />
    </>
  ),
);
