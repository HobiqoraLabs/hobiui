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

export interface HobiLocaleContextValue {
  locale: HobiLocale;
  dir: HobiDirection;
  messages: HobiMessages;
}

const DEFAULT_CONTEXT: HobiLocaleContextValue = {
  locale: "en-IN",
  dir: "ltr",
  messages: DEFAULT_MESSAGES_EN,
};

const HobiLocaleContext = createContext<HobiLocaleContextValue>(DEFAULT_CONTEXT);

export interface HobiProviderProps {
  /** Active BCP 47 locale tag, such as "en-IN", "hi-IN", or a future language tag. */
  locale?: HobiLocale;
  /** Text direction override; "auto" infers LTR/RTL from the locale subtag. */
  dir?: HobiDirection | "auto";
  /** Inline message overrides for the active locale. */
  messages?: HobiMessagesPatch;
  /** Additional locale dictionaries (for example "ta-IN", "mr-IN", "bn-IN"). */
  locales?: Record<string, HobiMessagesPatch>;
  /** Sync document.documentElement lang and dir attributes while mounted. */
  syncDocument?: boolean;
  /** Wrap children in a layout-transparent container with lang and dir attributes. */
  wrap?: boolean;
  children: ReactNode;
}

/** Provides active locale, text direction, and localized component copy to Hobi UI components. */
export function HobiProvider({
  locale = "en-IN",
  dir = "auto",
  messages,
  locales,
  syncDocument = false,
  wrap = true,
  children,
}: HobiProviderProps) {
  const resolvedDir = resolveDirection(locale, dir);
  const resolvedMessages = useMemo(
    () => resolveMessages(locale, locales, messages),
    [locale, locales, messages],
  );

  const value = useMemo<HobiLocaleContextValue>(
    () => ({
      locale,
      dir: resolvedDir,
      messages: resolvedMessages,
    }),
    [locale, resolvedDir, resolvedMessages],
  );

  useEffect(() => {
    if (!syncDocument || typeof document === "undefined") return;
    const root = document.documentElement;
    const previousLang = root.getAttribute("lang");
    const previousDir = root.getAttribute("dir");

    root.lang = locale;
    root.dir = resolvedDir;

    return () => {
      if (previousLang === null) root.removeAttribute("lang");
      else root.setAttribute("lang", previousLang);

      if (previousDir === null) root.removeAttribute("dir");
      else root.setAttribute("dir", previousDir);
    };
  }, [locale, resolvedDir, syncDocument]);

  return (
    <HobiLocaleContext.Provider value={value}>
      {wrap ? (
        <div lang={locale} dir={resolvedDir} style={{ display: "contents" }}>
          {children}
        </div>
      ) : children}
    </HobiLocaleContext.Provider>
  );
}

/** Returns the active Hobi UI locale, text direction, and localized component messages. */
export function useHobiLocale(): HobiLocaleContextValue {
  return useContext(HobiLocaleContext);
}
