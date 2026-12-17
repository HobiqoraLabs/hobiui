import { createIcon } from "../create-icon";

export const LotusIcon = createIcon(
  "LotusIcon",
  <>
    <path
      fill="none"
      d="M12 4c2.1 2.6 2.8 5.4 2 8.6-.4 1.6-1.1 2.9-2 3.9-.9-1-1.6-2.3-2-3.9-.8-3.2-.1-6 2-8.6Z"
    />
    <path fill="none" d="M10.2 11.4C9.2 9.1 7.4 7.7 5 7.3c-.4 4.1 1.3 7.2 5 8.8" />
    <path fill="none" d="M13.8 11.4c1-2.3 2.8-3.7 5.2-4.1.4 4.1-1.3 7.2-5 8.8" />
    <path
      fill="none"
      d="M5.6 11.8c-1.4.4-2.3 1.1-2.6 2.1 1.4 2.3 4.3 3.4 9 3.4s7.6-1.1 9-3.4c-.3-1-1.2-1.7-2.6-2.1"
    />
    <path fill="none" d="M4.5 19.6c2.4.8 4.9 1.2 7.5 1.2s5.1-.4 7.5-1.2" />
  </>,
  (maskId) => (
    <>
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <path
            d="M10.1 11.2c.3 1.8 1 3.5 1.9 5.3.9-1.8 1.6-3.5 1.9-5.3M5.4 12c1.4 2.4 3.7 3.9 6.6 4.5 2.9-.6 5.2-2.1 6.6-4.5"
            fill="none"
            stroke="black"
            strokeWidth={1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </mask>
      </defs>
      <g mask={`url(#${maskId})`} fill="currentColor" stroke="currentColor" strokeWidth={1.2}>
        <path d="M12 4c2.1 2.6 2.8 5.4 2 8.6-.4 1.6-1.1 2.9-2 3.9-.9-1-1.6-2.3-2-3.9-.8-3.2-.1-6 2-8.6Z" />
        <path d="M11.5 16.5C7 15.8 4.6 12.2 5 7.3c2.8.5 4.9 2.3 5.8 5.2l.7 4Z" />
        <path d="M12.5 16.5c4.5-.7 6.9-4.3 6.5-9.2-2.8.5-4.9 2.3-5.8 5.2l-.7 4Z" />
        <path d="M5.6 11.8c-1.4.4-2.3 1.1-2.6 2.1 1.4 2.3 4.3 3.4 9 3.4s7.6-1.1 9-3.4c-.3-1-1.2-1.7-2.6-2.1L12 16.8l-6.4-5Z" />
      </g>
      <path fill="none" strokeWidth={1.9} d="M4.5 19.6c2.4.8 4.9 1.2 7.5 1.2s5.1-.4 7.5-1.2" />
    </>
  ),
);
