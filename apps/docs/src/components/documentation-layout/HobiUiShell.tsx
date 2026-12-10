import { useEffect, useRef, useState } from "react";
import {
  ChevronDownIcon,
  CloseIcon,
  GithubIcon,
  LanguageIndicIcon,
  MenuIcon,
  MoonIcon,
  SearchIcon,
  SunIcon,
} from "@hobiui/icons";
import { DotGridMark, HobiProvider, InteractivePixels } from "@hobiui/react";
import leftRailArtwork from "../../assets/hobiui-left-rail.svg";
import leftRailArtworkDark from "../../assets/hobiui-left-rail.dark.svg";
import rightRailArtwork from "../../assets/hobiui-right-rail.svg";
import rightRailArtworkDark from "../../assets/hobiui-right-rail.dark.svg";
import { docsStrings, getInitialDocsLang, type DocsLang } from "../../config/i18n";
import { getNavigationLabel, navigationSections } from "../../config/navigation";
import ChapterNavigation from "./ChapterNavigation";
import DocumentationContent, { DocumentationOutline } from "./DocumentationContent";
import DocumentationSidebar from "./DocumentationSidebar";
import "./HobiUiShell.css";

import iconsPkg from "../../../../../packages/icons/package.json";
import reactPkg from "../../../../../packages/react/package.json";
import tokensPkg from "../../../../../packages/tokens/package.json";

type ThemePreference = "system" | "light" | "dark";

interface DocsVersionOption {
  id: string;
  label: string;
  summary: string;
  summaryHi: string;
  href?: string;
  isCurrent?: boolean;
}

const CURRENT_DOCS_VERSION = reactPkg.version;

const DOCS_VERSIONS: DocsVersionOption[] = [
  {
    id: CURRENT_DOCS_VERSION,
    label: `v${CURRENT_DOCS_VERSION}`,
    summary: "Current docs & packages (@hobiui/react, icons, tokens)",
    summaryHi: "वर्तमान दस्तावेज़ और पैकेज (@hobiui/react, icons, tokens)",
    isCurrent: true,
  },
  {
    id: "0.1.0",
    label: "v0.1.0",
    summary: "Initial release snapshot on npm & GitHub",
    summaryHi: "npm और GitHub पर प्रारंभिक रिलीज़",
    href: "https://www.npmjs.com/package/@hobiui/react/v/0.1.0",
  },
];

const PACKAGE_VERSIONS = [
  { name: "@hobiui/react", version: reactPkg.version, href: "https://www.npmjs.com/package/@hobiui/react" },
  { name: "@hobiui/tokens", version: tokensPkg.version, href: "https://www.npmjs.com/package/@hobiui/tokens" },
  { name: "@hobiui/icons", version: iconsPkg.version, href: "https://www.npmjs.com/package/@hobiui/icons" },
];

function getNextThemePreference(preference: ThemePreference): ThemePreference {
  if (preference === "system") return "light";
  if (preference === "light") return "dark";
  return "system";
}

function getInitialPage(): string {
  if (typeof window === "undefined") return "introduction";
  const page = new URLSearchParams(window.location.search).get("page");
  const validIds = new Set(navigationSections.flatMap((section) => section.items.map((item) => item.id)));
  return page && validIds.has(page) ? page : "introduction";
}

function syncUrlParams(pageId: string, lang: DocsLang) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  url.searchParams.set("page", pageId);
  url.searchParams.set("lang", lang);
  window.history.replaceState(null, "", url.toString());
}

/** Documentation chrome and the site's monument artwork. */
export default function HobiUiShell() {
  const [lang, setLang] = useState<DocsLang>(getInitialDocsLang);
  const [activePage, setActivePage] = useState<string>(getInitialPage);
  const [isVersionMenuOpen, setIsVersionMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileNavigationOpen, setIsMobileNavigationOpen] = useState(false);
  const [isMobileOutlineOpen, setIsMobileOutlineOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [themePreference, setThemePreference] = useState<ThemePreference>(() => {
    const preference = document.documentElement.dataset.themePreference;
    return preference === "light" || preference === "dark" ? preference : "system";
  });
  const [systemPrefersDark, setSystemPrefersDark] = useState(() =>
    window.matchMedia("(prefers-color-scheme: dark)").matches,
  );
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const versionContainerRef = useRef<HTMLDivElement | null>(null);
  const versionTriggerRef = useRef<HTMLButtonElement | null>(null);
  const mobileSearchTriggerRef = useRef<HTMLButtonElement | null>(null);
  const mobileMenuTriggerRef = useRef<HTMLButtonElement | null>(null);
  const mobileOutlineTriggerRef = useRef<HTMLButtonElement | null>(null);
  const mobileNavigationDialogRef = useRef<HTMLDialogElement | null>(null);
  const mobileOutlineDialogRef = useRef<HTMLDialogElement | null>(null);
  const t = docsStrings[lang];
  const chapters = navigationSections.flatMap((section) => section.items);
  const activeChapterIndex = chapters.findIndex((chapter) => chapter.id === activePage);
  const previousChapter = chapters[activeChapterIndex - 1];
  const nextChapter = chapters[activeChapterIndex + 1];
  const activeScheme = themePreference === "system"
    ? (systemPrefersDark ? "dark" : "light")
    : themePreference;
  const activeLeftRailArtwork = activeScheme === "dark" ? leftRailArtworkDark : leftRailArtwork;
  const activeRightRailArtwork = activeScheme === "dark" ? rightRailArtworkDark : rightRailArtwork;

  useEffect(() => {
    syncUrlParams(activePage, lang);
  }, [activePage, lang]);

  useEffect(() => {
    const handlePopState = () => {
      setActivePage(getInitialPage());
      setLang(getInitialDocsLang());
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    const schemePreference = window.matchMedia("(prefers-color-scheme: dark)");
    const updateSystemPreference = () => setSystemPrefersDark(schemePreference.matches);
    updateSystemPreference();
    schemePreference.addEventListener("change", updateSystemPreference);
    return () => schemePreference.removeEventListener("change", updateSystemPreference);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const colorSchemeMeta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    const themeColorMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    root.dataset.themePreference = themePreference;

    if (themePreference === "system") {
      root.removeAttribute("data-theme");
      if (colorSchemeMeta) colorSchemeMeta.content = "light dark";
      if (themeColorMeta) {
        themeColorMeta.content = getComputedStyle(root).backgroundColor || (systemPrefersDark ? "#0E0E0D" : "#F6F5F1");
      }
      try {
        window.localStorage.removeItem("hobiui-color-scheme");
      } catch {
        // The current tab still follows the system preference when storage is unavailable.
      }
    } else {
      root.dataset.theme = themePreference;
      if (colorSchemeMeta) colorSchemeMeta.content = themePreference;
      if (themeColorMeta) {
        themeColorMeta.content = getComputedStyle(root).backgroundColor || (themePreference === "dark" ? "#0E0E0D" : "#F6F5F1");
      }
      try {
        window.localStorage.setItem("hobiui-color-scheme", themePreference);
      } catch {
        // The current tab still uses the selected theme when storage is unavailable.
      }
    }
  }, [themePreference, systemPrefersDark]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== "hobiui-color-scheme") return;
      setThemePreference(event.newValue === "light" || event.newValue === "dark" ? event.newValue : "system");
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    if (!isVersionMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (versionContainerRef.current && !versionContainerRef.current.contains(event.target as Node)) {
        setIsVersionMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsVersionMenuOpen(false);
        versionTriggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isVersionMenuOpen]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.isComposing) return;
      if (event.key === "Escape" && isMobileSearchOpen) {
        setIsMobileSearchOpen(false);
        if (window.matchMedia("(max-width: 47.5em)").matches) {
          window.requestAnimationFrame(() => mobileSearchTriggerRef.current?.focus());
        }
        return;
      }
      if (
        !mobileNavigationDialogRef.current?.open &&
        !mobileOutlineDialogRef.current?.open &&
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        setIsMobileSearchOpen(true);
        window.requestAnimationFrame(() => searchInputRef.current?.focus());
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileSearchOpen]);

  const toggleMobileSearch = () => {
    const shouldOpen = !isMobileSearchOpen;
    setIsMobileSearchOpen(shouldOpen);
    if (shouldOpen) window.requestAnimationFrame(() => searchInputRef.current?.focus());
  };

  const openMobileDialog = (dialog: HTMLDialogElement | null) => {
    if (dialog && !dialog.open) dialog.showModal();
    setIsMobileNavigationOpen(dialog === mobileNavigationDialogRef.current);
    setIsMobileOutlineOpen(dialog === mobileOutlineDialogRef.current);
    setIsMobileSearchOpen(false);
  };

  const closeMobileDialogs = () => {
    mobileNavigationDialogRef.current?.close();
    mobileOutlineDialogRef.current?.close();
    setIsMobileNavigationOpen(false);
    setIsMobileOutlineOpen(false);
  };

  const navigateToChapter = (pageId: string) => {
    setActivePage(pageId);
    closeMobileDialogs();
    setIsMobileSearchOpen(false);
  };

  const switchLanguage = (nextLang: DocsLang) => {
    setLang(nextLang);
    try {
      window.localStorage.setItem("hobiui-docs-lang", nextLang);
    } catch {
      // Ignore storage failures when sandboxed.
    }
  };

  const openBuyMeACoffee = () => {
    const widgetTrigger = document.getElementById("bmc-wbtn");
    if (widgetTrigger instanceof HTMLElement) {
      widgetTrigger.click();
      return;
    }
    window.open("https://www.buymeacoffee.com/amansinghnishad", "_blank", "noopener,noreferrer");
  };

  return (
    <HobiProvider locale={lang === "hi" ? "hi-IN" : "en-IN"} syncDocument wrap={false}>
      <div className="hobiui-app">
        <a className="hobiui-skip-link" href="#hobiui-main-content">{t.skipToContent}</a>
        <header className={`hobiui-navbar${isMobileSearchOpen ? " is-search-open" : ""}`}>
          <div className="hobiui-navbar__identity">
            <div className="hobiui-brand">
              <DotGridMark size={28} tone="civic" className="hobiui-brand__mark" />
              <span className="hobiui-brand__name">{t.brandName}</span>
              <div className="hobiui-version-menu" ref={versionContainerRef}>
                <button
                  ref={versionTriggerRef}
                  type="button"
                  className="hobiui-version"
                  aria-label={`${t.versionSelectorLabel}: v${CURRENT_DOCS_VERSION}`}
                  aria-expanded={isVersionMenuOpen}
                  aria-haspopup="menu"
                  aria-controls="hobiui-version-listbox"
                  onClick={() => setIsVersionMenuOpen((open) => !open)}
                >
                  <span>v{CURRENT_DOCS_VERSION}</span>
                  <ChevronDownIcon size={12} strokeWidth={2.25} aria-hidden="true" />
                </button>
                {isVersionMenuOpen && (
                  <div
                    id="hobiui-version-listbox"
                    className="hobiui-version-dropdown"
                    role="menu"
                    aria-label={t.versionSelectorLabel}
                  >
                    {DOCS_VERSIONS.map((version) =>
                      version.isCurrent ? (
                        <button
                          key={version.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked="true"
                          className="hobiui-version-dropdown__item"
                          onClick={() => {
                            setIsVersionMenuOpen(false);
                            versionTriggerRef.current?.focus();
                          }}
                        >
                          <span className="hobiui-version-dropdown__row">
                            <span className="hobiui-version-dropdown__tag">{version.label}</span>
                            <span className="hobiui-version-dropdown__badge">{t.versionCurrentBadge}</span>
                          </span>
                          <span className="hobiui-version-dropdown__summary">
                            {lang === "hi" ? version.summaryHi : version.summary}
                          </span>
                        </button>
                      ) : (
                        <a
                          key={version.id}
                          role="menuitem"
                          className="hobiui-version-dropdown__item"
                          href={version.href}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => setIsVersionMenuOpen(false)}
                        >
                          <span className="hobiui-version-dropdown__row">
                            <span className="hobiui-version-dropdown__tag">{version.label}</span>
                            <span className="hobiui-version-dropdown__ext" aria-hidden="true">↗</span>
                          </span>
                          <span className="hobiui-version-dropdown__summary">
                            {lang === "hi" ? version.summaryHi : version.summary}
                          </span>
                        </a>
                      ),
                    )}
                    <div className="hobiui-version-dropdown__packages" aria-label={t.versionPackagesHeading}>
                      <span className="hobiui-version-dropdown__section-label">{t.versionPackagesHeading}</span>
                      {PACKAGE_VERSIONS.map((pkg) => (
                        <a
                          key={pkg.name}
                          role="menuitem"
                          className="hobiui-version-dropdown__pkg"
                          href={pkg.href}
                          target="_blank"
                          rel="noreferrer"
                          onClick={() => setIsVersionMenuOpen(false)}
                        >
                          <code>{pkg.name}</code>
                          <span>v{pkg.version}</span>
                        </a>
                      ))}
                    </div>
                    <div className="hobiui-version-dropdown__links">
                      <button
                        type="button"
                        role="menuitem"
                        className="hobiui-version-dropdown__footer-btn"
                        onClick={() => {
                          navigateToChapter("migration-guide");
                          setIsVersionMenuOpen(false);
                        }}
                      >
                        {t.versionMigrationGuide}
                      </button>
                      <a
                        role="menuitem"
                        className="hobiui-version-dropdown__footer"
                        href="https://github.com/HobiqoraLabs/hobiui/releases"
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => setIsVersionMenuOpen(false)}
                      >
                        {t.versionReleaseNotes}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <label className="hobiui-search" htmlFor="hobiui-docs-search">
            <SearchIcon />
            <input
              id="hobiui-docs-search"
              ref={searchInputRef}
              type="search"
              aria-label={t.searchAriaLabel}
              aria-keyshortcuts="Control+K Meta+K"
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.currentTarget.value)}
            />
            <kbd>{navigator.userAgent.includes("Mac") ? "⌘ K" : "Ctrl K"}</kbd>
          </label>

          <div className="hobiui-navbar__icons">
            <button
              ref={mobileSearchTriggerRef}
              className="hobiui-mobile-search-toggle"
              type="button"
              aria-label={isMobileSearchOpen ? t.closeSearch : t.openSearch}
              aria-expanded={isMobileSearchOpen}
              aria-controls="hobiui-docs-search"
              onClick={toggleMobileSearch}
            >
              <SearchIcon />
            </button>
            <div className="hobiui-lang-switch" role="group" aria-label={t.languageSwitchLabel}>
              <LanguageIndicIcon size={16} className="hobiui-lang-switch__icon" aria-hidden="true" />
              <button
                type="button"
                lang="en"
                aria-pressed={lang === "en"}
                className="hobiui-lang-switch__btn"
                onClick={() => switchLanguage("en")}
              >
                EN
              </button>
              <button
                type="button"
                lang="hi"
                aria-pressed={lang === "hi"}
                className="hobiui-lang-switch__btn"
                onClick={() => switchLanguage("hi")}
              >
                हिं
              </button>
            </div>
            <button
              className="hobiui-theme-toggle"
              type="button"
              aria-label={`Theme: ${themePreference}; currently ${activeScheme}. Activate to switch to ${getNextThemePreference(themePreference)} theme.`}
              title={`Theme: ${themePreference}`}
              onClick={() => setThemePreference(getNextThemePreference(themePreference))}
            >
              {activeScheme === "dark" ? <MoonIcon aria-hidden="true" /> : <SunIcon aria-hidden="true" />}
            </button>
            <a
              className="hobiui-navbar__github"
              href="https://github.com/HobiqoraLabs/hobiui"
              target="_blank"
              rel="noreferrer"
              aria-label="Hobi UI on GitHub"
            >
              <GithubIcon aria-hidden="true" />
            </a>
            <button
              className="hobiui-navbar__sponsor"
              type="button"
              aria-label={lang === "hi" ? "Buy Me a Coffee पर सहयोग करें" : "Support me on Buy me a coffee!"}
              title={lang === "hi" ? "Buy Me a Coffee पर सहयोग करें" : "Support me on Buy me a coffee!"}
              onClick={openBuyMeACoffee}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="square"
                strokeLinejoin="miter"
                aria-hidden="true"
              >
                <path d="M5 9h11v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V9Z" />
                <path d="M16 10h2a2 2 0 0 1 0 4h-2" />
                <path d="M8 5v2M11 4v3M14 5v2" />
              </svg>
            </button>
          </div>
        </header>

        <div className="hobiui-layout">
          <button
            ref={mobileMenuTriggerRef}
            className="hobiui-mobile-menu-toggle"
            type="button"
            aria-label={t.openMenu}
            aria-expanded={isMobileNavigationOpen}
            aria-controls="hobiui-mobile-navigation"
            onClick={() => openMobileDialog(mobileNavigationDialogRef.current)}
          >
            <MenuIcon aria-hidden="true" />
          </button>

          <button
            ref={mobileOutlineTriggerRef}
            className="hobiui-mobile-outline-toggle"
            type="button"
            aria-label={t.openOutline}
            aria-expanded={isMobileOutlineOpen}
            aria-controls="hobiui-mobile-outline"
            onClick={() => openMobileDialog(mobileOutlineDialogRef.current)}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <circle cx="4" cy="5" r="1" />
              <circle cx="4" cy="10" r="1" />
              <circle cx="4" cy="15" r="1" />
              <path d="M8 5h9M8 10h9M8 15h9" />
            </svg>
            <span>{t.onThisPage}</span>
          </button>

          <div className="hobiui-left-column">
            <div className="hobiui-left-column__art" aria-hidden="true">
              <InteractivePixels
                src={activeLeftRailArtwork}
                className="hobiui-rail__pixels"
                ariaLabel="Interactive India Gate pixel artwork"
                objectPosition={{ x: 1, y: 1 }}
              />
            </div>
            <DocumentationSidebar
              activePage={activePage}
              searchQuery={searchQuery}
              lang={lang}
              navId="hobiui-documentation-sidebar"
              onPageChange={navigateToChapter}
            />
          </div>

          <dialog
            id="hobiui-mobile-navigation"
            ref={mobileNavigationDialogRef}
            className="hobiui-mobile-navigation hobiui-mobile-drawer"
            aria-label={t.mobileNavAriaLabel}
            onClose={() => setIsMobileNavigationOpen(false)}
            onClick={(event) => {
              if (event.target === event.currentTarget) event.currentTarget.close();
            }}
          >
            <div className="hobiui-mobile-navigation__art" aria-hidden="true">
              <InteractivePixels
                src={activeLeftRailArtwork}
                className="hobiui-rail__pixels"
                ariaLabel="Interactive India Gate pixel artwork"
                objectPosition={{ x: 1, y: 1 }}
              />
            </div>
            <button
              className="hobiui-mobile-drawer__close"
              type="button"
              aria-label={t.closeMenu}
              autoFocus
              onClick={() => mobileNavigationDialogRef.current?.close()}
            >
              <CloseIcon aria-hidden="true" />
            </button>
            <DocumentationSidebar
              activePage={activePage}
              searchQuery={searchQuery}
              lang={lang}
              navId="hobiui-mobile-documentation-sidebar"
              onPageChange={navigateToChapter}
            />
          </dialog>

          <main className="hobiui-workspace" id="hobiui-main-content" tabIndex={-1}>
            <DocumentationContent pageId={activePage} lang={lang} onNavigate={navigateToChapter} />
            <ChapterNavigation
              previousChapter={previousChapter ? { id: previousChapter.id, label: getNavigationLabel(previousChapter, lang) } : undefined}
              nextChapter={nextChapter ? { id: nextChapter.id, label: getNavigationLabel(nextChapter, lang) } : undefined}
              colorScheme={activeScheme}
              lang={lang}
              onNavigate={navigateToChapter}
            />
          </main>

          <aside
            id="hobiui-page-outline"
            className="hobiui-page-outline"
            aria-labelledby="hobiui-page-outline-heading"
          >
            <div className="hobiui-page-outline__art" aria-hidden="true">
              <InteractivePixels
                src={activeRightRailArtwork}
                className="hobiui-rail__pixels"
                ariaLabel="Interactive Rashtrapati Bhavan pixel artwork"
                objectPosition={{ x: 0.5, y: 1 }}
                crop={{ left: 2, top: 2 }}
              />
            </div>
            <h2 id="hobiui-page-outline-heading" className="hobiui-page-outline__heading">{t.onThisPage}</h2>
            <DocumentationOutline pageId={activePage} lang={lang} />
          </aside>

          <dialog
            id="hobiui-mobile-outline"
            ref={mobileOutlineDialogRef}
            className="hobiui-mobile-outline hobiui-mobile-drawer"
            aria-labelledby="hobiui-mobile-outline-heading"
            onClose={() => setIsMobileOutlineOpen(false)}
            onClick={(event) => {
              if (event.target === event.currentTarget) event.currentTarget.close();
            }}
          >
            <h2 id="hobiui-mobile-outline-heading" className="hobiui-page-outline__heading">{t.onThisPage}</h2>
            <DocumentationOutline
              pageId={activePage}
              lang={lang}
              onNavigate={() => mobileOutlineDialogRef.current?.close()}
            />
            <button
              className="hobiui-mobile-drawer__close"
              type="button"
              aria-label={t.closeOutline}
              autoFocus
              onClick={() => mobileOutlineDialogRef.current?.close()}
            >
              <CloseIcon aria-hidden="true" />
            </button>
          </dialog>
        </div>
      </div>
    </HobiProvider>
  );
}
