import type { ReactNode } from "react";
import type { IconProps } from "./types";

/**
 * Shared SVG wrapper enforcing the locked 24x24 grid, uniform 1.75px square
 * hardware strokes, and accessible decorative-by-default semantics.
 */
export function createIcon(name: string, artwork: ReactNode) {
  function IconComponent({ size = 24, title, className, ...props }: IconProps) {
    const accessibleName = title ?? props["aria-label"];
    const isInformative = Boolean(accessibleName || props["aria-labelledby"]);

    return (
      <svg
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="square"
        strokeLinejoin="miter"
        strokeMiterlimit={2.5}
        role={props.role ?? (isInformative ? "img" : undefined)}
        aria-label={accessibleName}
        aria-hidden={props["aria-hidden"] ?? (isInformative ? undefined : true)}
        focusable="false"
        className={className}
        {...props}
      >
        {title && <title>{title}</title>}
        {artwork}
      </svg>
    );
  }

  IconComponent.displayName = name;
  return IconComponent;
}
