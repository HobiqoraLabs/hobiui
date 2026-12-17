import { forwardRef, useId, type ReactNode } from "react";
import type { IconProps } from "./types";

export type IconArtwork = ReactNode | ((maskId: string) => ReactNode);

/**
 * Shared SVG wrapper enforcing the locked 24x24 grid, uniform 1.75px square
 * hardware strokes, active/filled variant switching, and accessible defaults.
 */
export function createIcon(
  name: string,
  artwork: IconArtwork,
  activeArtwork?: IconArtwork,
) {
  const IconComponent = forwardRef<SVGSVGElement, IconProps>(function IconComponent(
    {
      size = 24,
      title,
      active = false,
      variant,
      className,
      ...props
    },
    ref,
  ) {
    const rawId = useId();
    const maskId = `hobi-icon-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
    const isActive = active || variant === "filled";
    const accessibleName = title ?? props["aria-label"];
    const isInformative = Boolean(accessibleName || props["aria-labelledby"]);
    const resolvedArtwork = isActive && activeArtwork ? activeArtwork : artwork;
    const content =
      typeof resolvedArtwork === "function"
        ? resolvedArtwork(maskId)
        : resolvedArtwork;

    return (
      <svg
        ref={ref}
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="square"
        strokeLinejoin="miter"
        strokeMiterlimit={2.5}
        data-active={isActive ? "true" : undefined}
        role={props.role ?? (isInformative ? "img" : undefined)}
        aria-label={accessibleName}
        aria-hidden={props["aria-hidden"] ?? (isInformative ? undefined : true)}
        focusable="false"
        className={className}
        {...props}
      >
        {title && <title>{title}</title>}
        {content}
      </svg>
    );
  });

  IconComponent.displayName = name;
  return IconComponent;
}
