import { useEffect, useState, type ReactNode } from "react";
import { Button } from "../button/Button";
import { useHobiLocale } from "../provider/HobiProvider";
import "./toast.css";

export type ToastVariant = "info" | "success" | "warning" | "error";

export interface ToastItem {
  id: string;
  title?: ReactNode;
  description: ReactNode;
  variant?: ToastVariant;
  /** Optional auto-dismiss timeout in ms; omit for persistent notifications. */
  duration?: number;
}

export interface ToastRegionProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
  "aria-label"?: string;
  className?: string;
}

function ToastCard({
  toast,
  dismissLabel,
  onDismiss,
}: {
  toast: ToastItem;
  dismissLabel: string;
  onDismiss: (id: string) => void;
}) {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!toast.duration || paused) return;
    const timer = window.setTimeout(() => onDismiss(toast.id), toast.duration);
    return () => window.clearTimeout(timer);
  }, [onDismiss, paused, toast.duration, toast.id]);

  return (
    <div
      role="status"
      aria-live={toast.variant === "error" ? "assertive" : "polite"}
      className={`hobiui-toast hobiui-toast--${toast.variant ?? "info"}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="hobiui-toast__content">
        {toast.title && <p className="hobiui-toast__title">{toast.title}</p>}
        <p className="hobiui-toast__description">{toast.description}</p>
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="hobiui-toast__close"
        aria-label={dismissLabel}
        onClick={() => onDismiss(toast.id)}
      >
        <span aria-hidden="true">×</span>
      </Button>
    </div>
  );
}

/** Accessible stackable toast notification region with focus/hover pause. */
export function ToastRegion({
  toasts,
  onDismiss,
  "aria-label": ariaLabel,
  className = "",
}: ToastRegionProps) {
  const { messages } = useHobiLocale();

  return (
    <div
      role="region"
      aria-label={ariaLabel ?? messages.toast.regionLabel}
      className={`hobiui-toast-region ${className}`.trim()}
    >
      {toasts.map((toast) => (
        <ToastCard
          key={toast.id}
          toast={toast}
          dismissLabel={messages.toast.dismissLabel}
          onDismiss={onDismiss}
        />
      ))}
    </div>
  );
}
