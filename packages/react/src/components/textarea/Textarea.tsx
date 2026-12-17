import type { TextareaHTMLAttributes } from "react";
import "../form-controls.css";

export type TextareaSize = "sm" | "md" | "lg";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  size?: TextareaSize;
  invalid?: boolean;
  /** Apply tabular monospace formatting for structured text or JSON/code blocks. */
  tabularNums?: boolean;
  /** Automatically grow and shrink height to fit typed content via `field-sizing: content`. */
  autoResize?: boolean;
}

/** Native multi-line textarea styled inside a recessed hardware well. */
export function Textarea({
  className = "",
  size = "md",
  invalid,
  tabularNums = false,
  autoResize = false,
  rows = 4,
  ...props
}: TextareaProps) {
  const isInvalid = Boolean(invalid || props["aria-invalid"] === true || props["aria-invalid"] === "true");
  const classes = [
    "hobiui-textarea",
    `hobiui-textarea--${size}`,
    tabularNums ? "hobiui-input--tabular" : "",
    autoResize ? "hobiui-textarea--auto" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <textarea
      {...props}
      rows={rows}
      className={classes}
      aria-invalid={invalid ? true : props["aria-invalid"]}
      data-invalid={isInvalid ? "true" : undefined}
    />
  );
}
