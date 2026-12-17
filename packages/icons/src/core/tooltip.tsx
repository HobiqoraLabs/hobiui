import { createIcon } from "../create-icon";

export const TooltipIcon = createIcon(
  "TooltipIcon",
  <>
    <path d="M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-7l-5 3v-3H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z" />
    <path fill="none" d="M12 7.5v3.5m0 2.75h.01" />
  </>,
  (maskId) => (
    <>
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <path
            d="M12 7.5v3.5m0 2.75h.01"
            fill="none"
            stroke="black"
            strokeWidth={2.1}
            strokeLinecap="square"
            strokeLinejoin="miter"
            strokeMiterlimit={2.5}
          />
        </mask>
      </defs>
      <path
        d="M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-7l-5 3v-3H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"
        fill="currentColor"
        mask={`url(#${maskId})`}
      />
    </>
  ),
);
