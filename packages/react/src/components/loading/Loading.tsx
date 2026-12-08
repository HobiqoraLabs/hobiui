import { useHobiLocale } from "../provider/HobiProvider";
import "./loading.css";

export type SpinnerSize = "sm" | "md" | "lg";

export interface SpinnerProps {
  size?: SpinnerSize;
  label?: string;
  className?: string;
}

const SPINNER_PX: Record<SpinnerSize, number> = {
  sm: 16,
  md: 24,
  lg: 32,
};

/** Accessible loading spinner with localized status text and reduced-motion support. */
export function Spinner({ size = "md", label, className = "" }: SpinnerProps) {
  const { messages } = useHobiLocale();
  const px = SPINNER_PX[size];

  return (
    <span role="status" className={`hobiui-spinner ${className}`.trim()}>
      <svg
        viewBox="0 0 24 24"
        width={px}
        height={px}
        fill="none"
        className="hobiui-spinner__svg"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={2.5} opacity={0.22} />
        <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" />
      </svg>
      <span className="hobiui-spinner__visually-hidden">{label ?? messages.loading.label}</span>
    </span>
  );
}

export interface SkeletonProps {
  variant?: "text" | "block" | "circle";
  width?: string | number;
  height?: string | number;
  lines?: number;
  className?: string;
}

/** Decorative content placeholder while asynchronous data loads. */
export function Skeleton({
  variant = "text",
  width = "100%",
  height,
  lines = 1,
  className = "",
}: SkeletonProps) {
  const resolvedHeight = height ?? (variant === "text" ? "0.95rem" : variant === "circle" ? "40px" : "88px");
  const resolvedWidth = variant === "circle" && width === "100%" ? resolvedHeight : width;

  if (variant === "text" && lines > 1) {
    return (
      <div className={`hobiui-skeleton-stack ${className}`.trim()} aria-hidden="true">
        {Array.from({ length: lines }, (_, index) => (
          <span
            key={index}
            className="hobiui-skeleton"
            style={{
              width: index === lines - 1 ? "72%" : resolvedWidth,
              height: resolvedHeight,
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`hobiui-skeleton ${variant === "circle" ? "hobiui-skeleton--circle" : ""} ${className}`.trim()}
      style={{ width: resolvedWidth, height: resolvedHeight }}
    />
  );
}
