import { createIcon } from "../create-icon";

export const PaletteIcon = createIcon(
  "PaletteIcon",
  <>
    <path d="M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 1.5-3.3 1.8 1.8 0 0 1 1.4-3h1.2A4.7 4.7 0 0 0 22 10c0-3.9-4.5-7-10-7Z" />
    <circle cx="7.5" cy="10" r="1" />
    <circle cx="10" cy="6.8" r="1" />
    <circle cx="15" cy="7" r="1" />
  </>,
  (maskId) => (
    <>
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <circle cx="7.5" cy="10" r="1.4" fill="black" stroke="none" />
          <circle cx="10" cy="6.8" r="1.4" fill="black" stroke="none" />
          <circle cx="15" cy="7" r="1.4" fill="black" stroke="none" />
        </mask>
      </defs>
      <path
        fill="currentColor"
        mask={`url(#${maskId})`}
        d="M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 1.5-3.3 1.8 1.8 0 0 1 1.4-3h1.2A4.7 4.7 0 0 0 22 10c0-3.9-4.5-7-10-7Z"
      />
    </>
  ),
);
