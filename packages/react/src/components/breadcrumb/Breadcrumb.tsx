import type { ReactNode } from "react";
import { useHobiLocale } from "../provider/HobiProvider";
import "./breadcrumb.css";

export interface BreadcrumbItem {
  label: ReactNode;
  href: string;
  onClick?: () => void;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  "aria-label"?: string;
  className?: string;
}

/** Hierarchical breadcrumb navigation marking the final item as the current page. */
export function Breadcrumb({ items, "aria-label": ariaLabel, className = "" }: BreadcrumbProps) {
  const { messages } = useHobiLocale();
  if (items.length === 0) return null;

  return (
    <nav className={`hobiui-breadcrumb ${className}`.trim()} aria-label={ariaLabel ?? messages.breadcrumb.ariaLabel}>
      <ol className="hobiui-breadcrumb__list">
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1;
          return (
            <li key={`${item.href}-${index}`} className="hobiui-breadcrumb__item">
              <a
                href={item.href}
                className="hobiui-breadcrumb__link"
                aria-current={isCurrent ? "page" : undefined}
                onClick={item.onClick ? (event) => { event.preventDefault(); item.onClick?.(); } : undefined}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
