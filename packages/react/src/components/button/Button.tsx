import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { useHobiLocale } from "../provider/HobiProvider";
import "./button.css";

export type ButtonVariant =
  | "solid"
  | "signal"
  | "tactile"
  | "hairline"
  | "ghost"
  | "destructive"
  | "outline";

export type ButtonSize = "sm" | "md" | "lg";
export type ButtonStatus = "idle" | "loading" | "success";
export type ButtonLedColor = "emerald" | "vermilion";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Visual active / latched state. */
  active?: boolean;
  /** Semantic toggle pressed state (exposes `aria-pressed` and latches visually). */
  pressed?: boolean;
  /** Hardware status micro-LED for latching toggles. */
  led?: boolean | ButtonLedColor;
  /** Async morphing state (`idle` -> `loading` -> `success`) without layout shift. */
  status?: ButtonStatus;
  /** Shorthand for `status="loading"`. */
  loading?: boolean;
  /** Custom label announced/displayed while `status="loading"`. */
  loadingLabel?: string;
  /** Custom label announced/displayed while `status="success"`. */
  successLabel?: string;
  /** Optional monospace keyboard shortcut chip rendered inside the button. */
  shortcut?: string;
  /** Require holding pointer or Enter/Space for `holdDuration` ms before confirming. */
  holdToConfirm?: boolean;
  /** Hold duration in ms (defaults to `1200`). */
  holdDuration?: number;
  /** Callback invoked when a hold-to-confirm action completes. */
  onConfirm?: () => void;
  /** Accessible hold instruction appended when `holdToConfirm` is enabled. */
  holdHint?: string;
}

/**
 * Tactile hardware-inspired button supporting 5 core variants + destructive,
 * zero-layout-shift async morphing, 1.2s hold-to-confirm safety, and LED latching toggles.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    className = "",
    variant = "solid",
    size = "md",
    active = false,
    pressed,
    led = false,
    status,
    loading,
    loadingLabel,
    successLabel,
    shortcut,
    holdToConfirm = false,
    holdDuration = 1200,
    onConfirm,
    holdHint,
    type = "button",
    disabled,
    onClick,
    onPointerDown,
    onPointerUp,
    onPointerLeave,
    onPointerCancel,
    onKeyDown,
    onKeyUp,
    onBlur,
    children,
    style,
    "aria-describedby": ariaDescribedBy,
    ...props
  },
  ref,
) {
  const { messages } = useHobiLocale();
  const holdHintId = useId();
  const [holding, setHolding] = useState(false);
  const timerRef = useRef<number | null>(null);
  const keyboardHoldingRef = useRef(false);

  const effectiveStatus: ButtonStatus = loading ? "loading" : (status ?? "idle");
  const isAsyncControlled = status !== undefined || loading !== undefined;
  const isLoading = effectiveStatus === "loading";
  const isDisabled = Boolean(disabled || isLoading);
  const isLatched = Boolean(active || pressed);
  const ledTone: ButtonLedColor | null =
    led === true ? "emerald" : led === false ? null : led;

  const clearHoldTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    keyboardHoldingRef.current = false;
    setHolding(false);
  }, []);

  useEffect(() => clearHoldTimer, [clearHoldTimer]);

  const startHold = useCallback(
    (sourceEvent?: MouseEvent<HTMLButtonElement>) => {
      if (!holdToConfirm || isDisabled || timerRef.current !== null) return;
      setHolding(true);
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        keyboardHoldingRef.current = false;
        setHolding(false);
        onConfirm?.();
        if (sourceEvent) {
          onClick?.(sourceEvent);
        }
      }, holdDuration);
    },
    [holdToConfirm, isDisabled, holdDuration, onConfirm, onClick],
  );

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    onPointerDown?.(event);
    if (event.button === 0) {
      startHold(event as unknown as MouseEvent<HTMLButtonElement>);
    }
  };

  const handlePointerEnd = (
    event: PointerEvent<HTMLButtonElement>,
    handler?: (e: PointerEvent<HTMLButtonElement>) => void,
  ) => {
    handler?.(event);
    clearHoldTimer();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyDown?.(event);
    if (!holdToConfirm || isDisabled) return;
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (!event.repeat && !keyboardHoldingRef.current) {
        keyboardHoldingRef.current = true;
        startHold(event as unknown as MouseEvent<HTMLButtonElement>);
      }
    }
  };

  const handleKeyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
    onKeyUp?.(event);
    if (!holdToConfirm) return;
    if (event.key === " " || event.key === "Enter") {
      clearHoldTimer();
    }
  };

  const classes = [
    "hobiui-button",
    `hobiui-button--${variant}`,
    `hobiui-button--${size}`,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const mergedStyle = holdToConfirm
    ? ({ ...style, "--hobiui-hold-duration": `${holdDuration}ms` } as CSSProperties)
    : style;

  const resolvedLoadingLabel = loadingLabel ?? messages.button.loading;
  const resolvedSuccessLabel = successLabel ?? messages.button.success;
  const resolvedHoldHint = holdHint ?? messages.button.holdToConfirmHint;

  const describedBy = [ariaDescribedBy, holdToConfirm ? holdHintId : undefined]
    .filter(Boolean)
    .join(" ") || undefined;

  const idleBody = (
    <>
      {ledTone && (
        <span
          className={`hobiui-button__led hobiui-button__led--${ledTone}`}
          aria-hidden="true"
        />
      )}
      {children}
      {shortcut && (
        <kbd className="hobiui-button__kbd" aria-hidden="true">
          {shortcut}
        </kbd>
      )}
    </>
  );

  return (
    <>
      <button
        {...props}
        ref={ref}
        className={classes}
        data-active={isLatched ? "true" : undefined}
        data-status={isAsyncControlled ? effectiveStatus : undefined}
        data-holding={holding ? "true" : undefined}
        aria-pressed={pressed}
        aria-busy={isLoading || undefined}
        aria-describedby={describedBy}
        disabled={isDisabled}
        type={type}
        style={mergedStyle}
        onClick={holdToConfirm ? undefined : onClick}
        onPointerDown={handlePointerDown}
        onPointerUp={(e) => handlePointerEnd(e, onPointerUp)}
        onPointerLeave={(e) => handlePointerEnd(e, onPointerLeave)}
        onPointerCancel={(e) => handlePointerEnd(e, onPointerCancel)}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onBlur={(e) => {
          onBlur?.(e);
          clearHoldTimer();
        }}
      >
        {holdToConfirm && (
          <span className="hobiui-button__track" aria-hidden="true">
            <span className="hobiui-button__fill" />
          </span>
        )}

        {isAsyncControlled ? (
          <span className="hobiui-button__content">
            <span className="hobiui-button__morph">
              <span
                className="hobiui-button__layer"
                data-layer-active={effectiveStatus === "idle" ? "true" : undefined}
                aria-hidden={effectiveStatus !== "idle" || undefined}
              >
                {idleBody}
              </span>
              <span
                className="hobiui-button__layer"
                data-layer-active={effectiveStatus === "loading" ? "true" : undefined}
                aria-hidden={effectiveStatus !== "loading" || undefined}
              >
                <span className="hobiui-button__spinner" aria-hidden="true" />
                <span>{resolvedLoadingLabel}</span>
              </span>
              <span
                className="hobiui-button__layer"
                data-layer-active={effectiveStatus === "success" ? "true" : undefined}
                aria-hidden={effectiveStatus !== "success" || undefined}
              >
                <svg
                  viewBox="0 0 24 24"
                  width={15}
                  height={15}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                  aria-hidden="true"
                >
                  <path d="m5 12 4 4L19 6" />
                </svg>
                <span>{resolvedSuccessLabel}</span>
              </span>
            </span>
          </span>
        ) : holdToConfirm ? (
          <span className="hobiui-button__content">{idleBody}</span>
        ) : (
          idleBody
        )}
      </button>
      {holdToConfirm && (
        <span id={holdHintId} className="hobiui-button__visually-hidden">
          {resolvedHoldHint}
        </span>
      )}
    </>
  );
});
