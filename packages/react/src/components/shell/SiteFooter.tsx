import type { ReactNode } from "react";
import { DotGridMark } from "../brand/DotGridMark";
import { PixelDivider } from "../brand/PixelDivider";
import "./shell.css";

export interface SiteFooterLink {
  label: ReactNode;
  href: string;
  onClick?: () => void;
}

export interface SiteFooterColumn {
  heading: ReactNode;
  links: SiteFooterLink[];
}

export interface SiteFooterProps {
  siteName: ReactNode;
  description?: ReactNode;
  columns?: SiteFooterColumn[];
  legal?: ReactNode;
  meta?: ReactNode;
  artwork?: ReactNode;
  logo?: ReactNode;
  className?: string;
}

/** Standardized Hobiqora footer with brand lockup, grouped links, pixel divider, and legal notice. */
export function SiteFooter({
  siteName,
  description,
  columns = [],
  legal,
  meta,
  artwork,
  logo,
  className = "",
}: SiteFooterProps) {
  return (
    <footer className={`hobiui-site-footer ${className}`.trim()}>
      <PixelDivider variant="accent" />
      <div className="hobiui-site-footer__inner">
        <div className="hobiui-site-footer__top">
          <div className="hobiui-site-footer__brand">
            <div className="hobiui-site-footer__lockup">
              {logo ?? <DotGridMark size={24} tone="civic" />}
              <span className="hobiui-site-footer__name">{siteName}</span>
            </div>
            {description && <p className="hobiui-site-footer__description">{description}</p>}
          </div>

          {columns.map((column, colIndex) => (
            <div className="hobiui-site-footer__group" key={colIndex}>
              <h3>{column.heading}</h3>
              <ul>
                {column.links.map((link, linkIndex) => (
                  <li key={`${link.href}-${linkIndex}`}>
                    <a
                      href={link.href}
                      onClick={link.onClick ? (event) => { event.preventDefault(); link.onClick?.(); } : undefined}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {artwork}

        {(legal || meta) && (
          <>
            <PixelDivider variant="subtle" />
            <div className="hobiui-site-footer__bottom">
              <div>{legal}</div>
              {meta && <div>{meta}</div>}
            </div>
          </>
        )}
      </div>
    </footer>
  );
}
