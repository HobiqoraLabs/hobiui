import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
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
  const [dragOffset, setDragOffset] = useState(0);
  const startXRef = useRef<number | null>(null);

  useEffect(() => {
    if (!toast.duration || paused) return;
    const timer = window.setTimeout(() => onDismiss(toast.id), toast.duration);
    return () => window.clearTimeout(timer);
  }, [onDismiss, paused, toast.duration, toast.id]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      onDismiss(toast.id);
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    startXRef.current = event.clientX;
    setPaused(true);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (startXRef.current === null) return;
    const dx = event.clientX - startXRef.current;
    if (dx > 0) setDragOffset(dx);
  };

  const handlePointerEnd = () => {
    if (startXRef.current === null) return;
    startXRef.current = null;
    if (dragOffset >= 80) {
      onDismiss(toast.id);
    } else {
      setDragOffset(0);
      setPaused(false);
    }
  };

  return (
    <div
      role="status"
      aria-live={toast.variant === "error" ? "assertive" : "polite"}
      className={`hobiui-toast hobiui-toast--${toast.variant ?? "info"}`}
      style={dragOffset > 0 ? { transform: `translateX(${dragOffset}px)`, opacity: Math.max(0.25, 1 - dragOffset / 160) } : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
    >
      <span className="hobiui-toast__led" aria-hidden="true" />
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
        <svg
          viewBox="0 0 24 24"
          width={14}
          height={14}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="square"
          aria-hidden="true"
        >
          <path d="m6 6 12 12M18 6 6 18" />
        </svg>
      </Button>
    </div>
  );
}

/** Accessible stackable toast notification region with hardware LED accents, swipe/Escape dismiss, and hover/focus pause. */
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
