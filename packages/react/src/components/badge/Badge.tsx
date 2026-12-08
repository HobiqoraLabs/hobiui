import type { HTMLAttributes, ReactNode } from "react";
import "./badge.css";

export type BadgeVariant = "neutral" | "brand" | "accent" | "civic" | "success" | "warning" | "error";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  children: ReactNode;
}

/** Compact status or category pill using semantic color pairs. */
export function Badge({ variant = "neutral", className = "", children, ...props }: BadgeProps) {
  return (
    <span {...props} className={`hobiui-badge hobiui-badge--${variant} ${className}`.trim()}>
      {children}
    </span>
  );
}
