import type { InputHTMLAttributes, ReactNode } from "react";
import "../form-controls.css";

export type InputSize = "sm" | "md" | "lg";
export type IndianInputFormat = "aadhaar" | "pan" | "ifsc" | "pin" | "mobile";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  size?: InputSize;
  invalid?: boolean;
  /** Apply tabular monospace alignment for IDs, currency, and codes. */
  tabularNums?: boolean;
  /** Configure Indian domain formatting defaults (Aadhaar, PAN, IFSC, PIN, Mobile). */
  indianFormat?: IndianInputFormat;
  /** Optional prefix addon inside the input frame, such as "+91" or "₹". */
  startAddon?: ReactNode;
  /** Optional suffix addon inside the input frame, such as "INR" or ".in". */
  endAddon?: ReactNode;
}

const INDIAN_FORMAT_DEFAULTS: Record<IndianInputFormat, Partial<InputHTMLAttributes<HTMLInputElement>>> = {
  aadhaar: {
    inputMode: "numeric",
    autoComplete: "off",
    autoCorrect: "off",
    spellCheck: false,
    maxLength: 14,
  },
  pan: {
    inputMode: "text",
    autoComplete: "off",
    autoCorrect: "off",
    autoCapitalize: "characters",
    spellCheck: false,
    maxLength: 10,
  },
  ifsc: {
    inputMode: "text",
    autoComplete: "off",
    autoCorrect: "off",
    autoCapitalize: "characters",
    spellCheck: false,
    maxLength: 11,
  },
  pin: {
    inputMode: "numeric",
    autoComplete: "postal-code",
    autoCorrect: "off",
    spellCheck: false,
    maxLength: 6,
  },
  mobile: {
    type: "tel",
    inputMode: "tel",
    autoComplete: "tel-national",
    autoCorrect: "off",
    spellCheck: false,
  },
};

/** Native text input inside a recessed hardware well with optional Indian identifier presets. */
export function Input({
  className = "",
  size = "md",
  invalid,
  tabularNums,
  indianFormat,
  startAddon,
  endAddon,
  ...props
}: InputProps) {
  const formatDefaults = indianFormat ? INDIAN_FORMAT_DEFAULTS[indianFormat] : undefined;
  const useTabular = Boolean(tabularNums || indianFormat);
  const isInvalid = Boolean(invalid || props["aria-invalid"] === true || props["aria-invalid"] === "true");

  const inputClasses = [
    "hobiui-input",
    `hobiui-input--${size}`,
    useTabular ? "hobiui-input--tabular" : "",
    !startAddon && !endAddon ? className : "",
  ]
    .filter(Boolean)
    .join(" ");

  const inputElement = (
    <input
      {...formatDefaults}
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
        <span className="hobiui-input-group__addon hobiui-input-group__addon--start">
          {startAddon}
        </span>
      )}
      {inputElement}
      {endAddon && (
        <span className="hobiui-input-group__addon hobiui-input-group__addon--end">
          {endAddon}
        </span>
      )}
    </div>
  );
}
