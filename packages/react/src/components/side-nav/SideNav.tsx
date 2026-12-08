import type { ReactNode } from "react";
import "./side-nav.css";

export interface SideNavItem {
  id?: string;
  label: ReactNode;
  href: string;
  current?: boolean;
  onClick?: () => void;
  items?: SideNavItem[];
}

export interface SideNavProps {
  items: SideNavItem[];
  "aria-label"?: string;
  className?: string;
}

/** Vertical portal navigation with optional nested sub-links. */
export function SideNav({ items, "aria-label": ariaLabel = "Section", className = "" }: SideNavProps) {
  if (items.length === 0) return null;

  const renderList = (entries: SideNavItem[], nested = false) => (
    <ul className={nested ? "hobiui-sidenav__sublist" : "hobiui-sidenav__list"}>
      {entries.map((item, index) => (
        <li key={item.id ?? `${item.href}-${index}`}>
          <a
            href={item.href}
            className="hobiui-sidenav__link"
            aria-current={item.current ? "page" : undefined}
            onClick={item.onClick ? (event) => { event.preventDefault(); item.onClick?.(); } : undefined}
          >
            {item.label}
          </a>
          {item.items && item.items.length > 0 && renderList(item.items, true)}
        </li>
      ))}
    </ul>
  );

  return (
    <nav className={`hobiui-sidenav ${className}`.trim()} aria-label={ariaLabel}>
      {renderList(items)}
    </nav>
  );
}
