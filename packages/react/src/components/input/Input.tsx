import type { InputHTMLAttributes, ReactNode } from "react";
import "../form-controls.css";

export type InputSize = "sm" | "md" | "lg";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  size?: InputSize;
  invalid?: boolean;
  /** Optional prefix addon inside the input frame, such as "+91" or "₹". */
  startAddon?: ReactNode;
  /** Optional suffix addon inside the input frame, such as "INR" or ".in". */
  endAddon?: ReactNode;
}

/** A native text input styled with shared semantic tokens. Pair it with a visible label. */
export function Input({
  className = "",
  size = "md",
  invalid,
  startAddon,
  endAddon,
  ...props
}: InputProps) {
  const isInvalid = Boolean(invalid || props["aria-invalid"] === true || props["aria-invalid"] === "true");
  const inputClasses = ["hobiui-input", `hobiui-input--${size}`, !startAddon && !endAddon ? className : ""]
    .filter(Boolean)
    .join(" ");

  const inputElement = (
    <input
      {...props}
      className={inputClasses}
      aria-invalid={invalid ? true : props["aria-invalid"]}
      data-invalid={isInvalid ? "true" : undefined}
    />
  );

  if (!startAddon && !endAddon) {
    return inputElement;
  }

  return (
    <div
      className={`hobiui-input-group ${className}`.trim()}
      data-invalid={isInvalid ? "true" : undefined}
    >
      {startAddon && (
        <span className="hobiui-input-group__addon hobiui-input-group__addon--start">{startAddon}</span>
      )}
      {inputElement}
      {endAddon && (
        <span className="hobiui-input-group__addon hobiui-input-group__addon--end">{endAddon}</span>
      )}
    </div>
  );
}
