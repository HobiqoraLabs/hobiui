import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from "react";
import { useHobiLocale } from "../provider/HobiProvider";
import "../form-controls.css";

export interface FormFieldControlProps {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  required?: boolean;
}

export interface FormFieldProps {
  label: ReactNode;
  htmlFor?: string;
  hint?: ReactNode;
  error?: ReactNode;
  /** Optional positive validation telemetry shown when `error` is absent. */
  validMessage?: ReactNode;
  required?: boolean;
  optional?: boolean;
  /** Reserve 1 line of vertical space below the control to prevent layout shift when errors toggle. */
  reserveStatusSpace?: boolean;
  className?: string;
  children: ReactNode | ((controlProps: FormFieldControlProps) => ReactNode);
}

/** Form field wrapper connecting a top-aligned label, helper hint, and zero-layout-shift inline validation. */
export function FormField({
  label,
  htmlFor,
  hint,
  error,
  validMessage,
  required = false,
  optional = false,
  reserveStatusSpace = true,
  className = "",
  children,
}: FormFieldProps) {
  const { messages } = useHobiLocale();
  const generatedId = useId();
  const controlId = htmlFor ?? `${generatedId}-control`;
  const hintId = `${generatedId}-hint`;
  const errorId = `${generatedId}-error`;
  const validId = `${generatedId}-valid`;

  const describedBy =
    [
      hint ? hintId : undefined,
      error ? errorId : validMessage ? validId : undefined,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  const controlProps: FormFieldControlProps = {
    id: controlId,
    "aria-describedby": describedBy,
    ...(error ? { "aria-invalid": true as const } : {}),
    ...(required ? { required: true } : {}),
  };

  let renderedControl: ReactNode;
  if (typeof children === "function") {
    renderedControl = children(controlProps);
  } else if (isValidElement<Record<string, unknown>>(children)) {
    const childElement = children as ReactElement<Record<string, unknown>>;
    const existingDescribedBy =
      typeof childElement.props["aria-describedby"] === "string"
        ? childElement.props["aria-describedby"]
        : undefined;
    const mergedDescribedBy = [existingDescribedBy, describedBy].filter(Boolean).join(" ") || undefined;

    renderedControl = cloneElement(childElement, {
      id: childElement.props.id ?? controlId,
      "aria-describedby": mergedDescribedBy,
      "aria-invalid": childElement.props["aria-invalid"] ?? (error ? true : undefined),
      required: childElement.props.required ?? (required || undefined),
    });
  } else {
    renderedControl = children;
  }

  return (
    <div className={`hobiui-field ${className}`.trim()}>
      <div className="hobiui-field__header">
        <label className="hobiui-field__label" htmlFor={controlId}>
          <span>{label}</span>
          {required && (
            <span className="hobiui-field__required" aria-hidden="true">
              *
            </span>
          )}
          {!required && optional && (
            <span className="hobiui-field__optional">{messages.formField.optionalLabel}</span>
          )}
        </label>
      </div>
      {hint && (
        <p id={hintId} className="hobiui-field__hint">
          {hint}
        </p>
      )}
      {renderedControl}
      {(reserveStatusSpace || error || validMessage) && (
        <div className="hobiui-field__status-slot">
          {error ? (
            <p id={errorId} className="hobiui-field__error" role="alert">
              <span className="hobiui-field__error-tag" aria-hidden="true">
                [ERR]
              </span>
              <span>{error}</span>
            </p>
          ) : validMessage ? (
            <p id={validId} className="hobiui-field__valid">
              <span aria-hidden="true">[OK]</span>
              <span>{validMessage}</span>
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
