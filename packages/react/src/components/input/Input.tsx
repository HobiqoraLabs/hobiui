import type { ChangeEvent, InputHTMLAttributes, ReactNode } from "react";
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
    maxLength: 11,
  },
};

function groupDigits(digits: string, groupSizes: number[]): string {
  const parts: string[] = [];
  let offset = 0;
  for (const size of groupSizes) {
    if (offset >= digits.length) break;
    parts.push(digits.slice(offset, offset + size));
    offset += size;
  }
  return parts.join(" ");
}

/** Normalize raw input text according to Indian identifier rules while typing. */
export function normalizeIndianInputValue(format: IndianInputFormat, raw: string): string {
  switch (format) {
    case "aadhaar": {
      const digits = raw.replace(/\D/g, "").slice(0, 12);
      return groupDigits(digits, [4, 4, 4]);
    }
    case "pan":
      return raw.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 10);
    case "ifsc":
      return raw.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 11);
    case "pin":
      return raw.replace(/\D/g, "").slice(0, 6);
    case "mobile": {
      let digits = raw.replace(/\D/g, "");
      if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
      else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
      digits = digits.slice(0, 10);
      return groupDigits(digits, [5, 5]);
    }
  }
}

/** Native text input inside a recessed hardware well with optional Indian identifier presets. */
export function Input({
  className = "",
  size = "md",
  invalid,
  tabularNums,
  indianFormat,
  startAddon,
  endAddon,
  onChange,
  value,
  defaultValue,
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

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (indianFormat) {
      const el = event.currentTarget;
      const raw = el.value;
      const formatted = normalizeIndianInputValue(indianFormat, raw);
      if (formatted !== raw) {
        const cursor = el.selectionStart;
        el.value = formatted;
        if (cursor !== null) {
          const nonSpaceBeforeCursor = raw.slice(0, cursor).replace(/\s+/g, "").length;
          let nextPos = 0;
          let seen = 0;
          while (nextPos < formatted.length && seen < nonSpaceBeforeCursor) {
            if (formatted[nextPos] !== " ") seen += 1;
            nextPos += 1;
          }
          el.setSelectionRange(nextPos, nextPos);
        }
      }
    }
    onChange?.(event);
  };

  const formattedValue =
    indianFormat && typeof value === "string" ? normalizeIndianInputValue(indianFormat, value) : value;
  const formattedDefaultValue =
    indianFormat && typeof defaultValue === "string"
      ? normalizeIndianInputValue(indianFormat, defaultValue)
      : defaultValue;

  const inputElement = (
    <input
      {...formatDefaults}
      {...props}
      value={formattedValue}
      defaultValue={formattedDefaultValue}
      onChange={handleChange}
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
