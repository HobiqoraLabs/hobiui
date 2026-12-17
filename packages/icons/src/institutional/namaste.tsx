import { createIcon } from "../create-icon";

export const NamasteIcon = createIcon(
  "NamasteIcon",
  <>
    <path fill="none" d="M12 4v12.5" />
    <path
      fill="none"
      d="M12 4c-1.8 2-3.1 4.9-3.5 8.1l-2.5 2.5a1.8 1.8 0 0 0 .2 2.7l1.6 1.2a2 2 0 0 0 2.7-.3L12 16.5"
    />
    <path
      fill="none"
      d="M12 4c1.8 2 3.1 4.9 3.5 8.1l2.5 2.5a1.8 1.8 0 0 1-.2 2.7l-1.6 1.2a2 2 0 0 1-2.7-.3L12 16.5"
    />
  </>,
  (maskId) => (
    <>
      <defs>
        <mask id={maskId}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <path d="M12 4.5v12.2" fill="none" stroke="black" strokeWidth={1.7} strokeLinecap="square" />
        </mask>
      </defs>
      <path
        fill="currentColor"
        mask={`url(#${maskId})`}
        d="M12 4c-1.8 2-3.1 4.9-3.5 8.1l-2.5 2.5a1.8 1.8 0 0 0 .2 2.7l1.6 1.2a2 2 0 0 0 2.7-.3L12 16.5l1.5 1.7a2 2 0 0 0 2.7.3l1.6-1.2a1.8 1.8 0 0 0 .2-2.7l-2.5-2.5C15.1 8.9 13.8 6 12 4Z"
      />
    </>
  ),
);
