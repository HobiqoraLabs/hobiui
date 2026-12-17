import { useId } from "react";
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

/** Accessible hardware loading spinner with localized status text and reduced-motion support. */
export function Spinner({ size = "md", label, className = "" }: SpinnerProps) {
  const { messages } = useHobiLocale();
  const resolvedLabel = label ?? messages.loading.label;
  const px = SPINNER_PX[size];

  return (
    <span role="status" aria-label={resolvedLabel} className={`hobiui-spinner ${className}`.trim()}>
      <svg
        viewBox="0 0 24 24"
        width={px}
        height={px}
        fill="none"
        className="hobiui-spinner__svg"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={2} opacity={0.2} />
        <path
          d="M21 12a9 9 0 0 0-9-9"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="square"
        />
      </svg>
      <span className="hobiui-spinner__visually-hidden">{resolvedLabel}</span>
    </span>
  );
}

export interface ProgressBarProps {
  /** Current progress value (omit for indeterminate progress). */
  value?: number;
  /** Maximum value (defaults to `100`). */
  max?: number;
  /** Optional visible or accessible label for the progress track. */
  label?: string;
  /** Display tabular numeric percentage / ratio telemetry alongside the label. */
  showValue?: boolean;
  /** Tone for the fill bar. */
  tone?: "brand" | "signal" | "success";
  className?: string;
}

/** Architectural progress bar with native `<progress>` semantics and tabular numeric telemetry. */
export function ProgressBar({
  value,
  max = 100,
  label,
  showValue = true,
  tone = "brand",
  className = "",
}: ProgressBarProps) {
  const { messages } = useHobiLocale();
  const labelId = useId();
  const resolvedLabel = label ?? messages.loading.progressLabel;
  const clampedValue =
    value === undefined ? undefined : Math.min(Math.max(value, 0), max);
  const percent =
    clampedValue === undefined || max <= 0
      ? null
      : Math.round((clampedValue / max) * 100);

  return (
    <div className={`hobiui-progress hobiui-progress--${tone} ${className}`.trim()}>
      {(label || (showValue && percent !== null)) && (
        <div className="hobiui-progress__header">
          <span id={labelId} className="hobiui-progress__label">
            {resolvedLabel}
          </span>
          {showValue && percent !== null && (
            <span className="hobiui-progress__value" aria-hidden="true">
              {percent}%
            </span>
          )}
        </div>
      )}
      <progress
        className="hobiui-progress__bar"
        value={clampedValue}
        max={max}
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : resolvedLabel}
      />
    </div>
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
