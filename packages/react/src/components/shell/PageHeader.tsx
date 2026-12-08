import type { ReactNode } from "react";
import "./shell.css";

export interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  eyebrow?: ReactNode;
  breadcrumb?: ReactNode;
  actions?: ReactNode;
  headingId?: string;
  className?: string;
}

/** Standardized editorial page header with optional breadcrumb, eyebrow badge, and actions. */
export function PageHeader({
  title,
  description,
  eyebrow,
  breadcrumb,
  actions,
  headingId,
  className = "",
}: PageHeaderProps) {
  return (
    <div className={`hobiui-page-header ${className}`.trim()}>
      {breadcrumb}
      <div className="hobiui-page-header__row">
        <div className="hobiui-page-header__copy">
          {eyebrow && <div>{eyebrow}</div>}
          <h1 id={headingId} tabIndex={headingId ? -1 : undefined} className="hobiui-page-header__title">
            {title}
          </h1>
          {description && <p className="hobiui-page-header__description">{description}</p>}
        </div>
        {actions && <div className="hobiui-page-header__actions">{actions}</div>}
      </div>
    </div>
  );
}
