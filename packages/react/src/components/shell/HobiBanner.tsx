import type { ReactNode } from "react";
import { DotGridMark } from "../brand/DotGridMark";
import { getPrimaryLanguageSubtag } from "../provider/messages";
import { useHobiLocale } from "../provider/HobiProvider";
import "./shell.css";

export interface HobiBannerLocaleOption {
  code: string;
  label: string;
}

export interface HobiBannerProps {
  /** Custom attribution copy; defaults to localized Hobiqora ecosystem attribution. */
  statement?: ReactNode;
  /** Optional language switcher options rendered inside the banner. */
  locales?: HobiBannerLocaleOption[];
  /** Optional controlled active locale code; falls back to active HobiProvider locale. */
  activeLocale?: string;
  /** Callback when the user selects another language option. */
  onLocaleChange?: (localeCode: string) => void;
  /** Extra controls placed on the end side of the banner (such as a theme toggle). */
  actions?: ReactNode;
  className?: string;
}

/** Official Hobiqora ecosystem identity bar with optional language switcher. */
export function HobiBanner({
  statement,
  locales,
  activeLocale,
  onLocaleChange,
  actions,
  className = "",
}: HobiBannerProps) {
  const { locale, messages } = useHobiLocale();
  const activeSubtag = getPrimaryLanguageSubtag(activeLocale ?? locale);
  const resolvedActiveLocale = (activeLocale ?? locale).toLowerCase();

  return (
    <div className={`hobiui-banner ${className}`.trim()}>
      <div className="hobiui-banner__inner">
        <div className="hobiui-banner__identity">
          <DotGridMark size={16} tone="civic" className="hobiui-banner__mark" />
          <span>{statement ?? messages.banner.attribution}</span>
        </div>

        {(locales?.length || actions) && (
          <div className="hobiui-banner__actions">
            {locales && locales.length > 0 && onLocaleChange && (
              <div
                className="hobiui-banner__lang-group"
                role="group"
                aria-label={messages.locale.switchLanguage}
              >
                {locales.map((option) => {
                  const isActive = option.code.toLowerCase() === resolvedActiveLocale
                    || getPrimaryLanguageSubtag(option.code) === activeSubtag;
                  return (
                    <button
                      key={option.code}
                      type="button"
                      lang={option.code}
                      aria-pressed={isActive}
                      className="hobiui-banner__lang-btn"
                      onClick={() => onLocaleChange(option.code)}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            )}
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
