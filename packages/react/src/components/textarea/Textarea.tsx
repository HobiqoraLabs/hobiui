import type { TextareaHTMLAttributes } from "react";
import "../form-controls.css";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
  /** Apply tabular monospace formatting for structured text or JSON/code blocks. */
  tabularNums?: boolean;
}

/** Native multi-line textarea styled inside a recessed hardware well. */
export function Textarea({
  className = "",
  invalid,
  tabularNums = false,
  rows = 4,
  ...props
}: TextareaProps) {
  const isInvalid = Boolean(invalid || props["aria-invalid"] === true || props["aria-invalid"] === "true");
  const classes = [
    "hobiui-textarea",
    tabularNums ? "hobiui-input--tabular" : "",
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
