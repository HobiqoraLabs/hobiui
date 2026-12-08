import type { TextareaHTMLAttributes } from "react";
import "../form-controls.css";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

/** A native multi-line textarea styled with shared semantic tokens. */
export function Textarea({ className = "", invalid, rows = 4, ...props }: TextareaProps) {
  const classes = ["hobiui-textarea", className].filter(Boolean).join(" ");

  return (
    <textarea
      {...props}
      rows={rows}
      className={classes}
      aria-invalid={invalid ? true : props["aria-invalid"]}
      data-invalid={invalid ? "true" : undefined}
    />
  );
}
