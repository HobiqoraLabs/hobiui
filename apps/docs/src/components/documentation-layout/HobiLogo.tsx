import { useId, type SVGProps } from "react";

export type HobiLogoProps = Omit<SVGProps<SVGSVGElement>, "viewBox" | "fill">;

/** Vector brand mark for HobiUI with theme-aware indigo gradient and saffron accents. */
export default function HobiLogo({
  width = 200,
  height = 200,
  "aria-hidden": ariaHidden,
  "aria-label": ariaLabel = "HobiUI Logo",
  role,
  ...props
}: HobiLogoProps) {
  const gradientId = useId();
  const isDecorative = ariaHidden === true || ariaHidden === "true";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 200"
      width={width}
      height={height}
      fill="none"
      aria-hidden={ariaHidden}
      role={isDecorative ? undefined : (role ?? "img")}
      aria-label={isDecorative ? undefined : ariaLabel}
      {...props}
    >
      <defs>
        <linearGradient id={gradientId} x1="10" y1="10" x2="190" y2="190" gradientUnits="userSpaceOnUse">
          <stop offset="0%" style={{ stopColor: "var(--hobiui-logo-stop-1, #312E81)" }} />
          <stop offset="50%" style={{ stopColor: "var(--hobiui-logo-stop-2, #4338CA)" }} />
          <stop offset="100%" style={{ stopColor: "var(--hobiui-logo-stop-3, #5B4CF5)" }} />
        </linearGradient>
      </defs>

      <path d="M50 48H72V89H128V48H150V152H128V111H72V152H50Z" fill={`url(#${gradientId})`} />
      <path d="M89 77V42A32 32 0 0 1 121 10H190A22 22 0 0 1 168 32H121A10 10 0 0 0 111 42V77Z" fill={`url(#${gradientId})`} />
      <path d="M111 123V158A32 32 0 0 1 79 190H10A22 22 0 0 1 32 168H79A10 10 0 0 0 89 158V123Z" fill={`url(#${gradientId})`} />
      <path d="M10 10A22 22 0 0 1 32 32V81A8 8 0 0 0 40 89V111A30 30 0 0 1 10 81Z" fill={`url(#${gradientId})`} />
      <path d="M190 190A22 22 0 0 1 168 168V119A8 8 0 0 0 160 111V89A30 30 0 0 1 190 119Z" fill={`url(#${gradientId})`} />

      <circle cx="61" cy="21" r="10.5" fill="var(--hobiui-logo-accent, #F25C05)" />
      <circle cx="179" cy="61" r="10.5" fill="var(--hobiui-logo-accent, #F25C05)" />
      <circle cx="21" cy="139" r="10.5" fill="var(--hobiui-logo-accent, #F25C05)" />
      <circle cx="139" cy="179" r="10.5" fill="var(--hobiui-logo-accent, #F25C05)" />
    </svg>
  );
}
