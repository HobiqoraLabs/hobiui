import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { DotGridMark } from "../brand/DotGridMark";
import { useHobiLocale } from "../provider/HobiProvider";
import "./shell.css";

export interface SiteHeaderNavItem {
  label: ReactNode;
  href: string;
  current?: boolean;
  onClick?: () => void;
}

export interface SiteHeaderProps {
  siteName: ReactNode;
  subtitle?: ReactNode;
  homeHref?: string;
  onHomeClick?: () => void;
  navItems?: SiteHeaderNavItem[];
  navLabel?: string;
  actions?: ReactNode;
  skipToHref?: string;
  skipLabel?: string;
  logo?: ReactNode;
  className?: string;
}

/** Standardized Hobiqora site header with brand lockup, primary navigation, and mobile drawer toggle. */
export function SiteHeader({
  siteName,
  subtitle,
  homeHref = "/",
  onHomeClick,
  navItems = [],
  navLabel,
  actions,
  skipToHref = "#main-content",
  skipLabel,
  logo,
  className = "",
}: SiteHeaderProps) {
  const { messages } = useHobiLocale();
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileNavId = useId();
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const resolvedNavLabel = navLabel ?? messages.siteHeader.primaryNavLabel;

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const renderNavLinks = (isMobile: boolean) => (
    <ul className={isMobile ? "hobiui-site-header__mobile-list" : "hobiui-site-header__list"}>
      {navItems.map((item, index) => (
        <li key={`${item.href}-${index}`}>
          <a
            href={item.href}
            className="hobiui-site-header__link"
            aria-current={item.current ? "page" : undefined}
            onClick={(event) => {
              if (item.onClick) {
                event.preventDefault();
                item.onClick();
              }
              if (isMobile) setMobileOpen(false);
            }}
          >
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <header className={`hobiui-site-header ${className}`.trim()}>
      {skipToHref && (
        <a className="hobiui-skip-link" href={skipToHref}>
          {skipLabel ?? messages.navigation.skipToContent}
        </a>
      )}
      <div className="hobiui-site-header__inner">
        <a
          className="hobiui-site-header__brand"
          href={homeHref}
          onClick={onHomeClick ? (event) => { event.preventDefault(); onHomeClick(); } : undefined}
        >
          {logo ?? <DotGridMark size={28} tone="civic" />}
          <span className="hobiui-site-header__brand-text">
            <span className="hobiui-site-header__title">{siteName}</span>
            {subtitle && <span className="hobiui-site-header__subtitle">{subtitle}</span>}
          </span>
        </a>

        {navItems.length > 0 && (
          <nav className="hobiui-site-header__nav hobiui-site-header__nav--desktop" aria-label={resolvedNavLabel}>
            {renderNavLinks(false)}
          </nav>
        )}

        <div className="hobiui-site-header__controls">
          {actions}
          {navItems.length > 0 && (
            <button
              ref={menuButtonRef}
              type="button"
              className="hobiui-site-header__menu-btn"
              aria-expanded={mobileOpen}
              aria-controls={mobileNavId}
              aria-label={mobileOpen ? messages.navigation.closeMenu : messages.navigation.openMenu}
              onClick={() => setMobileOpen((current) => !current)}
            >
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
                {mobileOpen ? (
                  <path d="M6 6l12 12M18 6L6 18" />
                ) : (
                  <path d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>
          )}
        </div>
      </div>

      {navItems.length > 0 && mobileOpen && (
        <div id={mobileNavId} className="hobiui-site-header__mobile-panel">
          <nav aria-label={resolvedNavLabel}>
            {renderNavLinks(true)}
          </nav>
        </div>
      )}
    </header>
  );
}
