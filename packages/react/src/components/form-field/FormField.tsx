import { cloneElement, isValidElement, useId, useState, type ReactElement, type ReactNode } from "react";
import { useHobiLocale } from "../provider/HobiProvider";
import "../form-controls.css";

function matchesUserInvalid(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (!target.matches("input, select, textarea")) return false;
  try {
    return target.matches(":user-invalid");
  } catch {
    return false;
  }
}

export interface FormFieldControlProps {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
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
  const [nativeUserInvalid, setNativeUserInvalid] = useState(false);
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

  const isInvalid = Boolean(error) || (!validMessage && nativeUserInvalid);
  const derivedAriaInvalid: boolean | undefined = isInvalid
    ? true
    : validMessage || required
      ? false
      : undefined;

  const controlProps: FormFieldControlProps = {
    id: controlId,
    "aria-describedby": describedBy,
    ...(derivedAriaInvalid !== undefined ? { "aria-invalid": derivedAriaInvalid } : {}),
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
    const childRequired = Boolean(childElement.props.required ?? required);

    renderedControl = cloneElement(childElement, {
      id: childElement.props.id ?? controlId,
      "aria-describedby": mergedDescribedBy,
      "aria-invalid":
        childElement.props["aria-invalid"] ??
        (isInvalid ? true : validMessage || childRequired ? false : undefined),
      required: childElement.props.required ?? (required || undefined),
    });
  } else {
    renderedControl = children;
  }

  return (
    <div
      className={`hobiui-field ${className}`.trim()}
      onBlurCapture={(event) => {
        if (event.target instanceof HTMLElement && event.target.matches("input, select, textarea")) {
          setNativeUserInvalid(matchesUserInvalid(event.target));
        }
      }}
      onChangeCapture={(event) => {
        if (event.target instanceof HTMLElement && event.target.matches("input, select, textarea")) {
          setNativeUserInvalid(matchesUserInvalid(event.target));
        }
      }}
      onInputCapture={(event) => {
        if (nativeUserInvalid && event.target instanceof HTMLElement && event.target.matches("input, select, textarea")) {
          setNativeUserInvalid(matchesUserInvalid(event.target));
        }
      }}
      onInvalidCapture={(event) => {
        if (event.target instanceof HTMLElement && event.target.matches("input, select, textarea")) {
          setNativeUserInvalid(true);
        }
      }}
    >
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
              <span className="hobiui-field__valid-tag" aria-hidden="true">
                [OK]
              </span>
              <span>{validMessage}</span>
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
