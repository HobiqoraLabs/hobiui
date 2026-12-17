import { useEffect, useId, useRef, type InputHTMLAttributes, type ReactNode } from "react";
import "../form-controls.css";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode;
  description?: ReactNode;
  invalid?: boolean;
  /** Render the mixed/indeterminate dash state on the native checkbox. */
  indeterminate?: boolean;
}

/** Labeled native checkbox with crisp custom check geometry, indeterminate support, and 44px target. */
export function Checkbox({
  label,
  description,
  invalid,
  indeterminate = false,
  className = "",
  ...props
}: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const descriptionId = useId();
  const isInvalid = Boolean(invalid || props["aria-invalid"] === true || props["aria-invalid"] === "true");
  const describedBy = [props["aria-describedby"], description ? descriptionId : undefined]
    .filter(Boolean)
    .join(" ") || undefined;

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <label
      className={`hobiui-choice ${className}`.trim()}
      data-disabled={props.disabled || undefined}
      data-invalid={isInvalid || undefined}
    >
      <input
        {...props}
        ref={inputRef}
        className="hobiui-choice__input"
        type="checkbox"
        aria-invalid={invalid ? true : props["aria-invalid"]}
        aria-describedby={describedBy}
      />
      <span className="hobiui-choice__content">
        <span className="hobiui-choice__label">{label}</span>
        {description && (
          <span className="hobiui-choice__description" id={descriptionId}>
            {description}
          </span>
        )}
      </span>
    </label>
  );
}
