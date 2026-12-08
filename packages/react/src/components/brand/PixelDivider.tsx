import type { HTMLAttributes } from "react";
import "./brand.css";

export interface PixelDividerProps extends HTMLAttributes<HTMLHRElement> {
  /** "subtle" renders a dotted rule; "accent" adds a restrained saffron/navy/green bar. */
  variant?: "subtle" | "accent";
}

/** Decorative dotted horizontal separator echoing Hobiqora's pixel motif. */
export function PixelDivider({ variant = "subtle", className = "", ...props }: PixelDividerProps) {
  const classes = [
    "hobiui-pixel-divider",
    variant === "accent" ? "hobiui-pixel-divider--accent" : "",
    className,
  ].filter(Boolean).join(" ");

  return <hr aria-hidden="true" {...props} className={classes} />;
}
