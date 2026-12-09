import type { HTMLAttributes, ReactNode } from "react";
import "./card.css";

export type CardVariant = "default" | "subtle" | "elevated" | "hairline";

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  variant?: CardVariant;
  interactive?: boolean;
  title?: ReactNode;
  description?: ReactNode;
  media?: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
}

/** Editorial structural container with hairline borders and optional media/header/footer bands. */
export function Card({
  variant = "default",
  interactive = false,
  title,
  description,
  media,
  header,
  footer,
  className = "",
  children,
  ...props
}: CardProps) {
  const classes = [
    "hobiui-card",
    variant !== "default" ? `hobiui-card--${variant}` : "",
    interactive ? "hobiui-card--interactive" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section {...props} className={classes}>
      {media && <div className="hobiui-card__media">{media}</div>}
      {(header || title || description) && (
        <header className="hobiui-card__header">
          {header}
          {title && <h3 className="hobiui-card__title">{title}</h3>}
          {description && <p className="hobiui-card__description">{description}</p>}
        </header>
      )}
      {children && <div className="hobiui-card__body">{children}</div>}
      {footer && <footer className="hobiui-card__footer">{footer}</footer>}
    </section>
  );
}
