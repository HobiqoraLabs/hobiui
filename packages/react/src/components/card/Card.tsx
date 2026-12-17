import type { HTMLAttributes, ReactNode } from "react";
import "./card.css";

export type CardVariant = "default" | "subtle" | "elevated" | "hairline";
export type CardOrientation = "vertical" | "horizontal";
export type CardMediaAspect = "auto" | "landscape" | "portrait" | "square";

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  variant?: CardVariant;
  orientation?: CardOrientation;
  mediaAspect?: CardMediaAspect;
  interactive?: boolean;
  title?: ReactNode;
  description?: ReactNode;
  media?: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
}

/** Editorial structural container with hairline borders, container-responsive orientation, and optional media/header/footer bands. */
export function Card({
  variant = "default",
  orientation = "vertical",
  mediaAspect = "auto",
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
    orientation === "horizontal" ? "hobiui-card--horizontal" : "",
    interactive ? "hobiui-card--interactive" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const hasHeader = Boolean(header || title || description);
  const hasMain = Boolean(hasHeader || children || footer);

  return (
    <article
      {...props}
      className={classes}
      data-orientation={orientation}
      data-media-aspect={media ? mediaAspect : undefined}
    >
      <div className="hobiui-card__frame">
        {media && <div className="hobiui-card__media">{media}</div>}
        {hasMain && (
          <div className="hobiui-card__main">
            {hasHeader && (
              <header className="hobiui-card__header">
                {header}
                {title && <h3 className="hobiui-card__title">{title}</h3>}
                {description && <p className="hobiui-card__description">{description}</p>}
              </header>
            )}
            {children && <div className="hobiui-card__body">{children}</div>}
            {footer && <footer className="hobiui-card__footer">{footer}</footer>}
          </div>
        )}
      </div>
    </article>
  );
}
