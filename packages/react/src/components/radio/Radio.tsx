import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import "../form-controls.css";

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode;
  description?: ReactNode;
  invalid?: boolean;
  name: string;
}

/** Labeled native radio option with crisp hardware dial geometry and 44px hit target. */
export function Radio({
  label,
  description,
  invalid,
  className = "",
  ...props
}: RadioProps) {
  const descriptionId = useId();
  const isInvalid = Boolean(invalid || props["aria-invalid"] === true || props["aria-invalid"] === "true");
  const describedBy = [props["aria-describedby"], description ? descriptionId : undefined]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <label
      className={`hobiui-choice ${className}`.trim()}
      data-disabled={props.disabled || undefined}
      data-invalid={isInvalid || undefined}
    >
      <input
        {...props}
        className="hobiui-choice__input"
        type="radio"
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
