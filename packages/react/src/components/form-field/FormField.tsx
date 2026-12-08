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
  required?: boolean;
  optional?: boolean;
  className?: string;
  children: ReactNode | ((controlProps: FormFieldControlProps) => ReactNode);
}

/** Form field wrapper connecting a visible label, helper hint, and accessible error message. */
export function FormField({
  label,
  htmlFor,
  hint,
  error,
  required = false,
  optional = false,
  className = "",
  children,
}: FormFieldProps) {
  const { messages } = useHobiLocale();
  const generatedId = useId();
  const controlId = htmlFor ?? `${generatedId}-control`;
  const hintId = `${generatedId}-hint`;
  const errorId = `${generatedId}-error`;

  const describedBy = [hint ? hintId : undefined, error ? errorId : undefined]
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
    const existingDescribedBy = typeof childElement.props["aria-describedby"] === "string"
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
      <label className="hobiui-field__label" htmlFor={controlId}>
        <span>{label}</span>
        {required && <span className="hobiui-field__required" aria-hidden="true">*</span>}
        {!required && optional && (
          <span className="hobiui-field__optional">{messages.formField.optionalLabel}</span>
        )}
      </label>
      {hint && <p id={hintId} className="hobiui-field__hint">{hint}</p>}
      {renderedControl}
      {error && (
        <p id={errorId} className="hobiui-field__error" role="alert">
          <span aria-hidden="true">!</span>
          <span>{error}</span>
        </p>
      )}
    </div>
  );
}
