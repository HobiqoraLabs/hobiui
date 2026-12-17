import { createIcon } from "../create-icon";

export const DigitalPaymentIcon = createIcon(
  "DigitalPaymentIcon",
  <>
    <path
      fill="none"
      d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"
    />
    <path fill="none" d="M9 8h6M9 10.5h6M11 8a2.5 2.5 0 0 1 0 5H9l5 3.8" />
  </>,
  (maskId) => (
    <>
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <path
            d="M9 8.2h6M9 10.5h6M11 8.2a2.3 2.3 0 0 1 0 4.6H9l4.8 3.5"
            fill="none"
            stroke="black"
            strokeWidth={1.65}
            strokeLinecap="square"
            strokeLinejoin="miter"
            strokeMiterlimit={2.5}
          />
        </mask>
      </defs>
      <path
        fill="none"
        d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"
      />
      <rect x="6" y="6" width="12" height="12" rx="1.5" fill="currentColor" stroke="none" mask={`url(#${maskId})`} />
    </>
  ),
);
