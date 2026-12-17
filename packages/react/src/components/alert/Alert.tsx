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
    <svg
      viewBox="0 0 24 24"
      width={18}
      height={18}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      {variant === "success" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="m8.5 12 2.5 2.5L16 9" />
        </>
      )}
      {variant === "warning" && (
        <>
          <path d="M12 4 3 19h18L12 4Z" />
          <path d="M12 10v4m0 3h.01" />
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
          <path d="M12 11v5m0-8h.01" />
        </>
      )}
    </svg>
  );
}

/** Crisp left-rail status banner with zero heavy background wash and localized dismiss control. */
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
      )}
    </div>
  );
}
