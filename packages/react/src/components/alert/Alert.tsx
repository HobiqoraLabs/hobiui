import type { HTMLAttributes, ReactNode } from "react";
import { Button } from "../button/Button";
import { useHobiLocale } from "../provider/HobiProvider";
import "./alert.css";

export type AlertVariant = "info" | "success" | "warning" | "error";

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  variant?: AlertVariant;
  title?: ReactNode;
  icon?: ReactNode;
  dismissible?: boolean;
  dismissLabel?: string;
  onDismiss?: () => void;
  children: ReactNode;
}

function DefaultAlertIcon({ variant }: { variant: AlertVariant }) {
  return (
    <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {variant === "success" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="m9 12 2 2 4-4" />
        </>
      )}
      {variant === "warning" && (
        <>
          <path d="M12 4 3 19h18L12 4Z" />
          <path d="M12 10v4M12 17h.01" />
        </>
      )}
      {variant === "error" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="m15 9-6 6M9 9l6 6" />
        </>
      )}
      {variant === "info" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8h.01" />
        </>
      )}
    </svg>
  );
}

/** Semantic status notice banner pairing border, icon, and text cues. */
export function Alert({
  variant = "info",
  title,
  icon,
  dismissible = false,
  dismissLabel,
  onDismiss,
  role,
  className = "",
  children,
  ...props
}: AlertProps) {
  const { messages } = useHobiLocale();
  const resolvedRole = role ?? (variant === "error" || variant === "warning" ? "alert" : "status");

  return (
    <div
      {...props}
      role={resolvedRole}
      className={`hobiui-alert hobiui-alert--${variant} ${className}`.trim()}
    >
      <span className="hobiui-alert__icon">
        {icon ?? <DefaultAlertIcon variant={variant} />}
      </span>
      <div className="hobiui-alert__content">
        {title && <p className="hobiui-alert__title">{title}</p>}
        <div className="hobiui-alert__body">{children}</div>
      </div>
      {dismissible && (
        <Button
          variant="ghost"
          size="sm"
          className="hobiui-alert__close"
          aria-label={dismissLabel ?? messages.alert.dismissLabel}
          onClick={onDismiss}
        >
          <span aria-hidden="true">×</span>
        </Button>
      )}
    </div>
  );
}
