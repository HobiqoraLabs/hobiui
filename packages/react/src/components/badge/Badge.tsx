import type { HTMLAttributes, ReactNode } from "react";
import "./badge.css";

export type BadgeVariant =
  | "neutral"
  | "brand"
  | "accent"
  | "civic"
  | "info"
  | "success"
  | "warning"
  | "error";

export type BadgeShape = "tag" | "pill";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  /** Hardware corner geometry ("tag" follows precision/architectural radius; "pill" is fully rounded). */
  shape?: BadgeShape;
  /** Render a 6px hardware status LED indicator dot before the label. */
  dot?: boolean;
  /** Use tabular monospace font for IDs, versions, and telemetry counts. */
  mono?: boolean;
  children: ReactNode;
}

/** Compact hardware status tag or category badge using semantic color tokens. */
export function Badge({
  variant = "neutral",
  shape = "tag",
  dot = false,
  mono = false,
  className = "",
  children,
  ...props
}: BadgeProps) {
  const classes = [
    "hobiui-badge",
    `hobiui-badge--${variant}`,
    shape === "pill" ? "hobiui-badge--pill" : "",
    mono ? "hobiui-badge--mono" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <span {...props} className={classes}>
      {dot && <span className="hobiui-badge__led" aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}
