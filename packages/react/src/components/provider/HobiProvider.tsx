import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import {
  DEFAULT_MESSAGES_EN,
  resolveDirection,
  resolveMessages,
  type HobiDirection,
  type HobiLocale,
  type HobiMessages,
  type HobiMessagesPatch,
} from "./messages";

export type HobiThemeMode = "light" | "dark" | "system";
export type HobiRadiusMode = "precision" | "architectural";
export type HobiDensityMode = "comfortable" | "compact";

export interface HobiLocaleContextValue {
  locale: HobiLocale;
  dir: HobiDirection;
  theme: HobiThemeMode;
  radius: HobiRadiusMode;
  density: HobiDensityMode;
  messages: HobiMessages;
}

const DEFAULT_CONTEXT: HobiLocaleContextValue = {
  locale: "en-IN",
  dir: "ltr",
  theme: "system",
  radius: "precision",
  density: "comfortable",
  messages: DEFAULT_MESSAGES_EN,
};

const HobiLocaleContext = createContext<HobiLocaleContextValue>(DEFAULT_CONTEXT);

export interface HobiProviderProps {
  /** Active BCP 47 locale tag, such as "en-IN", "hi-IN", or a future language tag. */
  locale?: HobiLocale;
  /** Text direction override; "auto" infers LTR/RTL from the locale subtag. */
  dir?: HobiDirection | "auto";
  /** Color theme mode ("light", "dark", or "system"). */
  theme?: HobiThemeMode;
  /** Corner geometry mode ("precision" 6px default, or "architectural" 2px). */
  radius?: HobiRadiusMode;
  /** Control and layout density ("comfortable" or "compact"). */
  density?: HobiDensityMode;
  /** Inline message overrides for the active locale. */
  messages?: HobiMessagesPatch;
  /** Additional locale dictionaries (for example "ta-IN", "mr-IN", "bn-IN"). */
  locales?: Record<string, HobiMessagesPatch>;
  /** Sync document.documentElement lang, dir, and data-* attributes while mounted. */
  syncDocument?: boolean;
  /** Wrap children in a layout-transparent container with lang, dir, and data-* attributes. */
  wrap?: boolean;
  children: ReactNode;
}

/** Provides active locale, theme/geometry/density modes, and localized copy to Hobi UI components. */
export function HobiProvider({
  locale = "en-IN",
  dir = "auto",
  theme,
  radius,
  density,
  messages,
  locales,
  syncDocument = false,
  wrap = true,
  children,
}: HobiProviderProps) {
  const resolvedDir = resolveDirection(locale, dir);
  const resolvedTheme: HobiThemeMode = theme ?? "system";
  const resolvedRadius: HobiRadiusMode = radius ?? "precision";
  const resolvedDensity: HobiDensityMode = density ?? "comfortable";

  const resolvedMessages = useMemo(
    () => resolveMessages(locale, locales, messages),
    [locale, locales, messages],
  );

  const value = useMemo<HobiLocaleContextValue>(
    () => ({
      locale,
      dir: resolvedDir,
      theme: resolvedTheme,
      radius: resolvedRadius,
      density: resolvedDensity,
      messages: resolvedMessages,
    }),
    [locale, resolvedDir, resolvedTheme, resolvedRadius, resolvedDensity, resolvedMessages],
  );

  useEffect(() => {
    if (!syncDocument || typeof document === "undefined") return;
    const root = document.documentElement;
    const previousLang = root.getAttribute("lang");
    const previousDir = root.getAttribute("dir");
    const previousTheme = root.getAttribute("data-theme");
    const previousRadius = root.getAttribute("data-radius");
    const previousDensity = root.getAttribute("data-density");

    root.lang = locale;
    root.dir = resolvedDir;

    if (theme === "light" || theme === "dark") {
      root.setAttribute("data-theme", theme);
    } else if (theme === "system") {
      root.removeAttribute("data-theme");
    }

    if (radius !== undefined) {
      root.setAttribute("data-radius", radius);
    }

    if (density !== undefined) {
      root.setAttribute("data-density", density);
    }

    return () => {
      if (previousLang === null) root.removeAttribute("lang");
      else root.setAttribute("lang", previousLang);

      if (previousDir === null) root.removeAttribute("dir");
      else root.setAttribute("dir", previousDir);

      if (theme !== undefined) {
        if (previousTheme === null) root.removeAttribute("data-theme");
        else root.setAttribute("data-theme", previousTheme);
      }

      if (radius !== undefined) {
        if (previousRadius === null) root.removeAttribute("data-radius");
        else root.setAttribute("data-radius", previousRadius);
      }

      if (density !== undefined) {
        if (previousDensity === null) root.removeAttribute("data-density");
        else root.setAttribute("data-density", previousDensity);
      }
    };
  }, [locale, resolvedDir, theme, radius, density, syncDocument]);

  return (
    <HobiLocaleContext.Provider value={value}>
      {wrap ? (
        <div
          lang={locale}
          dir={resolvedDir}
          data-theme={theme === "light" || theme === "dark" ? theme : undefined}
          data-radius={radius}
          data-density={density}
          style={{ display: "contents" }}
        >
          {children}
        </div>
      ) : (
        children
      )}
    </HobiLocaleContext.Provider>
  );
}

/** Returns the active Hobi UI locale, theme/geometry/density modes, text direction, and messages. */
export function useHobiLocale(): HobiLocaleContextValue {
  return useContext(HobiLocaleContext);
}
