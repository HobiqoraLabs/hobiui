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

const EXIT_DURATION_MS = 180;

function ToastCard({
  toast,
  dismissLabel,
  exiting = false,
  onDismiss,
}: {
  toast: ToastItem;
  dismissLabel: string;
  exiting?: boolean;
  onDismiss: (id: string) => void;
}) {
  const [paused, setPaused] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const startXRef = useRef<number | null>(null);

  useEffect(() => {
    if (exiting || !toast.duration || paused) return;
    const timer = window.setTimeout(() => onDismiss(toast.id), toast.duration);
    return () => window.clearTimeout(timer);
  }, [exiting, onDismiss, paused, toast.duration, toast.id]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (exiting) return;
    if (event.key === "Escape") {
      event.stopPropagation();
      onDismiss(toast.id);
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (exiting || (event.target as HTMLElement).closest("button")) return;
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
      role={exiting ? undefined : "status"}
      aria-live={exiting ? undefined : toast.variant === "error" ? "assertive" : "polite"}
      aria-hidden={exiting ? "true" : undefined}
      inert={exiting ? true : undefined}
      data-exiting={exiting ? "true" : undefined}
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

/** Accessible top-stacked toast notification region with hardware LED accents and upward exit fade-out. */
export function ToastRegion({
  toasts,
  onDismiss,
  "aria-label": ariaLabel,
  className = "",
}: ToastRegionProps) {
  const { messages } = useHobiLocale();
  const regionRef = useRef<HTMLDivElement | null>(null);
  const lastExternalFocusRef = useRef<HTMLElement | null>(null);
  const [exitingToasts, setExitingToasts] = useState<ToastItem[]>([]);
  const prevToastsRef = useRef<ToastItem[]>(toasts);
  const exitTimersRef = useRef<Map<string, number>>(new Map());

  const handleDismiss = (id: string) => {
    const active = typeof document !== "undefined" ? document.activeElement : null;
    const regionEl = regionRef.current;
    const wasFocusedInside = Boolean(active && regionEl?.contains(active));
    const remainingCount = toasts.filter((item) => item.id !== id).length;

    onDismiss(id);

    if (wasFocusedInside && typeof window !== "undefined") {
      window.setTimeout(() => {
        if (remainingCount > 0) {
          const nextClose = regionRef.current?.querySelector<HTMLButtonElement>(".hobiui-toast:not([data-exiting='true']) .hobiui-toast__close");
          nextClose?.focus();
        } else if (lastExternalFocusRef.current?.isConnected) {
          lastExternalFocusRef.current.focus();
        }
      }, 0);
    }
  };

  useEffect(() => {
    const previous = prevToastsRef.current;
    prevToastsRef.current = toasts;

    const currentIds = new Set(toasts.map((item) => item.id));
    const removed = previous.filter((item) => !currentIds.has(item.id));
    if (removed.length === 0) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) return;

    setExitingToasts((prev) => {
      const existingIds = new Set(prev.map((item) => item.id));
      return [...prev, ...removed.filter((item) => !existingIds.has(item.id))];
    });

    for (const item of removed) {
      window.clearTimeout(exitTimersRef.current.get(item.id));
      const timer = window.setTimeout(() => {
        exitTimersRef.current.delete(item.id);
        setExitingToasts((prev) => prev.filter((exiting) => exiting.id !== item.id));
      }, EXIT_DURATION_MS);
      exitTimersRef.current.set(item.id, timer);
    }
  }, [toasts]);

  useEffect(() => {
    const timers = exitTimersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const visibleExiting = exitingToasts.filter(
    (exiting) => !toasts.some((active) => active.id === exiting.id),
  );

  return (
    <div
      ref={regionRef}
      role="region"
      aria-label={ariaLabel ?? messages.toast.regionLabel}
      className={`hobiui-toast-region ${className}`.trim()}
      onFocusCapture={(event) => {
        const related = event.relatedTarget;
        if (related instanceof HTMLElement && !regionRef.current?.contains(related)) {
          lastExternalFocusRef.current = related;
        }
      }}
    >
      {visibleExiting.map((toast) => (
        <ToastCard
          key={`exit-${toast.id}`}
          toast={toast}
          dismissLabel={messages.toast.dismissLabel}
          exiting
          onDismiss={handleDismiss}
        />
      ))}
      {toasts.map((toast) => (
        <ToastCard
          key={toast.id}
          toast={toast}
          dismissLabel={messages.toast.dismissLabel}
          onDismiss={handleDismiss}
        />
      ))}
    </div>
  );
}
