import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import "../form-controls.css";

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode;
  description?: ReactNode;
  invalid?: boolean;
  /** Active track tone: monochrome Obsidian Ink ("brand") or International Vermilion ("signal"). */
  tone?: "brand" | "signal";
}

/** Physical rocker-style switch built on a native checkbox with `role="switch"`. */
export function Switch({
  label,
  description,
  invalid,
  tone = "brand",
  className = "",
  ...props
}: SwitchProps) {
  const descriptionId = useId();
  const isInvalid = Boolean(invalid || props["aria-invalid"] === true || props["aria-invalid"] === "true");
  const describedBy = [props["aria-describedby"], description ? descriptionId : undefined]
    .filter(Boolean)
    .join(" ") || undefined;

  const classes = [
    "hobiui-switch",
    tone === "signal" ? "hobiui-switch--signal" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <label
      className={classes}
      data-disabled={props.disabled || undefined}
      data-invalid={isInvalid || undefined}
    >
      <input
        {...props}
        className="hobiui-switch__input"
        type="checkbox"
        role="switch"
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
