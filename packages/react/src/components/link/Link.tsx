import type { AnchorHTMLAttributes, ReactNode } from "react";
import { useHobiLocale } from "../provider/HobiProvider";
import "./link.css";

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  underline?: "always" | "hover";
  tone?: "default" | "signal";
  external?: boolean;
  children: ReactNode;
}

/** Styled semantic anchor with Vermilion hover/focus feedback and optional external indicator. */
export function Link({
  underline = "always",
  tone = "default",
  external = false,
  className = "",
  target,
  rel,
  children,
  ...props
}: LinkProps) {
  const { messages } = useHobiLocale();
  const classes = [
    "hobiui-link",
    underline === "hover" ? "hobiui-link--hover" : "",
    tone === "signal" ? "hobiui-link--signal" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const opensExternal = external || target === "_blank";

  return (
    <a
      {...props}
      target={external ? (target ?? "_blank") : target}
      rel={external ? (rel ?? "noopener noreferrer") : rel}
      aria-description={props["aria-description"] ?? (opensExternal ? messages.link.opensNewTab : undefined)}
      className={classes}
    >
      <span>{children}</span>
      {external && (
        <svg
          viewBox="0 0 24 24"
          width={14}
          height={14}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="square"
          strokeLinejoin="miter"
          aria-hidden="true"
          className="hobiui-link__external-icon"
        >
          <path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
        </svg>
      )}
    </a>
  );
}
