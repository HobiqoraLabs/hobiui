import { createIcon } from "../create-icon";

export const PackageIcon = createIcon(
  "PackageIcon",
  <>
    <path d="m12 3 8 5v8l-8 5-8-5V8l8-5Z" />
    <path fill="none" d="m4 8 8 4 8-4M12 12v9" />
  </>,
  (maskId) => (
    <>
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <path
            d="m4 8 8 4 8-4M12 12v9"
            fill="none"
            stroke="black"
            strokeWidth={1.9}
            strokeLinecap="square"
            strokeLinejoin="miter"
            strokeMiterlimit={2.5}
          />
        </mask>
      </defs>
      <path d="m12 3 8 5v8l-8 5-8-5V8l8-5Z" fill="currentColor" mask={`url(#${maskId})`} />
    </>
  ),
);
