import type { SelectHTMLAttributes } from "react";
import { INDIAN_STATES_AND_UTS } from "../../utils/indian-states";
import { getPrimaryLanguageSubtag } from "../provider/messages";
import { useHobiLocale } from "../provider/HobiProvider";
import "../form-controls.css";

export type SelectSize = "sm" | "md" | "lg";

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  size?: SelectSize;
  invalid?: boolean;
  /** Automatically populate all 36 Indian States and UTs localized to the active HobiProvider locale. */
  preset?: "indian-states";
  /** Optional unselectable placeholder option rendered first when `preset` is used. */
  placeholder?: string;
}

/** Native select dropdown inside a recessed well with optional localized Indian State/UT preset. */
export function Select({
  className = "",
  size = "md",
  invalid,
  preset,
  placeholder,
  children,
  ...props
}: SelectProps) {
  const { locale } = useHobiLocale();
  const isHi = getPrimaryLanguageSubtag(locale) === "hi";
  const isInvalid = Boolean(invalid || props["aria-invalid"] === true || props["aria-invalid"] === "true");
  const classes = ["hobiui-select", `hobiui-select--${size}`].filter(Boolean).join(" ");

  const options =
    children ??
    (preset === "indian-states" ? (
      <>
        {placeholder && (
          <option value="" disabled={Boolean(props.required)}>
            {placeholder}
          </option>
        )}
        {INDIAN_STATES_AND_UTS.map((region) => (
          <option key={region.code} value={region.code}>
            {isHi ? region.nameHi : region.name}
          </option>
        ))}
      </>
    ) : null);

  return (
    <div className={`hobiui-select-wrap ${className}`.trim()}>
      <select
        {...props}
        className={classes}
        aria-invalid={invalid ? true : props["aria-invalid"]}
        data-invalid={isInvalid ? "true" : undefined}
      >
        {options}
      </select>
      <svg
        viewBox="0 0 24 24"
        width={16}
        height={16}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="square"
        strokeLinejoin="miter"
        aria-hidden="true"
        className="hobiui-select-wrap__chevron"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </div>
  );
}
