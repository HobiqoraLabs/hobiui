import { useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { useHobiLocale } from "@hobiui/react";
import * as HobiIcons from "@hobiui/icons";
import type { IconProps } from "@hobiui/icons";
import { docsStrings } from "../../config/i18n";
import "./IconCatalog.css";

type IconCategory = "Core UI" | "Navigation" | "Forms" | "Feedback" | "Institutional";
type IconComponent = ComponentType<IconProps>;

interface IconEntry {
  exportName: string;
  label: string;
  category: IconCategory;
  keywords: string;
  Component: IconComponent;
}

const CATEGORY_MAP: Record<string, IconCategory> = {
  ArrowLeftIcon: "Navigation",
  ArrowRightIcon: "Navigation",
  BoltIcon: "Navigation",
  ChevronDownIcon: "Navigation",
  ChevronLeftIcon: "Navigation",
  ChevronRightIcon: "Navigation",
  ChevronUpIcon: "Navigation",
  CloseIcon: "Navigation",
  FolderIcon: "Navigation",
  GridIcon: "Navigation",
  HomeIcon: "Navigation",
  MenuIcon: "Navigation",
  PackageIcon: "Navigation",
  RefreshIcon: "Navigation",
  ButtonIcon: "Forms",
  CheckboxIcon: "Forms",
  InputIcon: "Forms",
  RadioIcon: "Forms",
  SelectIcon: "Forms",
  SwitchIcon: "Forms",
  ErrorIcon: "Feedback",
  InfoIcon: "Feedback",
  LoadingIcon: "Feedback",
  SuccessIcon: "Feedback",
  WarningIcon: "Feedback",
  AgricultureIcon: "Institutional",
  AshokaChakraIcon: "Institutional",
  CitizenServicesIcon: "Institutional",
  DigitalPaymentIcon: "Institutional",
  DocumentVerifiedIcon: "Institutional",
  HeritageIcon: "Institutional",
  IndiaGateIcon: "Institutional",
  InstitutionIcon: "Institutional",
  LanguageIndicIcon: "Institutional",
  LotusIcon: "Institutional",
  NamasteIcon: "Institutional",
  RupeeIcon: "Institutional",
};

const KEYWORDS_MAP: Record<string, string> = {
  RupeeIcon: "currency inr money payment रुपया",
  LanguageIndicIcon: "hindi devanagari translate भाषा हिन्दी",
  DigitalPaymentIcon: "upi qr rupee scan भुगतान",
  AshokaChakraIcon: "wheel civic india प्रतीक चक्र",
  LotusIcon: "heritage culture flower कमल",
  IndiaGateIcon: "monument delhi landmark इंडिया गेट",
  InstitutionIcon: "civic governance building कार्यालय",
  HeritageIcon: "tourism monument culture विरासत",
  CitizenServicesIcon: "public portal help नागरिक सेवा",
  AgricultureIcon: "farming crop rural कृषि",
  DocumentVerifiedIcon: "certificate record प्रमाणपत्र",
  NamasteIcon: "greeting welcome respect नमस्ते",
};

const CATEGORIES: Array<"All" | IconCategory> = [
  "All",
  "Core UI",
  "Navigation",
  "Forms",
  "Feedback",
  "Institutional",
];

function toHumanLabel(exportName: string): string {
  return exportName
    .replace(/Icon$/, "")
    .replace(/([a-z])([A-Z])/g, "$1 $2");
}

export function IconCatalog({ locale }: { locale?: "en" | "hi" }) {
  const { locale: contextLocale } = useHobiLocale();
  const activeLang: "en" | "hi" = locale ?? (contextLocale.toLowerCase().startsWith("hi") ? "hi" : "en");
  const isHi = activeLang === "hi";
  const categoryLabels = docsStrings[activeLang].iconCatalog.categories;

  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<"All" | IconCategory>("All");
  const [previewSize, setPreviewSize] = useState<16 | 20 | 24>(20);
  const [strokeWidth, setStrokeWidth] = useState<1.5 | 1.75 | 2>(1.75);
  const [previewActive, setPreviewActive] = useState(false);
  const [selectedName, setSelectedName] = useState<string>("SearchIcon");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [liveStatus, setLiveStatus] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const inspectorGlyphRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | undefined>(undefined);

  const allIcons = useMemo<IconEntry[]>(() => {
    return Object.entries(HobiIcons)
      .filter(([name, value]) => name.endsWith("Icon") && typeof value === "function")
      .map(([exportName, Component]) => ({
        exportName,
        label: toHumanLabel(exportName),
        category: CATEGORY_MAP[exportName] ?? "Core UI",
        keywords: KEYWORDS_MAP[exportName] ?? "",
        Component: Component as IconComponent,
      }));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allIcons.filter((icon) => {
      const matchesCat = activeCategory === "All" || icon.category === activeCategory;
      const matchesQuery =
        !q ||
        icon.exportName.toLowerCase().includes(q) ||
        icon.label.toLowerCase().includes(q) ||
        icon.category.toLowerCase().includes(q) ||
        icon.keywords.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [allIcons, activeCategory, query]);

  const grouped = useMemo(() => {
    const order: IconCategory[] = ["Core UI", "Navigation", "Forms", "Feedback", "Institutional"];
    return order
      .map((category) => ({
        category,
        items: filtered.filter((item) => item.category === category),
      }))
      .filter((group) => group.items.length > 0);
  }, [filtered]);

  const selectedIcon =
    allIcons.find((item) => item.exportName === selectedName) ?? filtered[0] ?? allIcons[0];

  const triggerCopy = async (key: string, text: string, announcement: string) => {
    window.clearTimeout(copyTimerRef.current);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setLiveStatus(announcement);
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
        setLiveStatus("");
        copyTimerRef.current = undefined;
      }, 1400);
    } catch {
      setLiveStatus(docsStrings[activeLang].iconCatalog.copyFailed);
    }
  };

  const handleCellClick = (icon: IconEntry) => {
    setSelectedName(icon.exportName);
    const jsxTag = previewActive ? `<${icon.exportName} active />` : `<${icon.exportName} />`;
    void triggerCopy(
      `cell:${icon.exportName}`,
      jsxTag,
      docsStrings[activeLang].iconCatalog.copiedStatus(icon.exportName),
    );
  };

  const copySvgMarkup = () => {
    const svg = inspectorGlyphRef.current?.querySelector("svg")?.outerHTML;
    if (svg) {
      void triggerCopy(
        "inspector:svg",
        svg,
        isHi ? `${selectedIcon.exportName} SVG कॉपी हो गया।` : `Copied ${selectedIcon.exportName} SVG markup.`,
      );
    }
  };

  return (
    <div className="hobi-icon-catalog">
      {/* Sticky Filter & Optical Controls */}
      <div className="hobi-icon-deck">
        <div className="hobi-icon-deck__top">
          <div className="hobi-icon-search">
            <HobiIcons.SearchIcon size={16} className="hobi-icon-search__icon" />
            <input
              ref={searchRef}
              type="search"
              className="hobi-icon-search__input"
              value={query}
              onChange={(e) => setQuery(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && query) {
                  e.preventDefault();
                  setQuery("");
                }
              }}
              placeholder={isHi ? "आइकन या श्रेणी खोजें..." : "Search icons by name or category..."}
              aria-label={isHi ? "आइकन खोजें" : "Search icons"}
            />
            <span className="hobi-icon-search__meta">
              <span>
                {filtered.length}/{allIcons.length}
              </span>
              {query && (
                <button
                  type="button"
                  className="hobi-icon-search__clear"
                  onClick={() => setQuery("")}
                  aria-label={isHi ? "खोज साफ़ करें" : "Clear search"}
                >
                  ESC
                </button>
              )}
            </span>
          </div>
        </div>

        <div className="hobi-icon-deck__bottom">
          <div className="hobi-icon-tabs" role="group" aria-label={isHi ? "आइकन श्रेणियां" : "Icon categories"}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className="hobi-icon-tab"
                aria-pressed={activeCategory === cat}
                onClick={() => setActiveCategory(cat)}
              >
                {cat === "All" ? (isHi ? "सभी" : "All") : categoryLabels[cat]}
              </button>
            ))}
          </div>

          <div className="hobi-icon-controls">
            <div className="hobi-icon-segmented" role="group" aria-label={isHi ? "आइकन आकार" : "Preview size"}>
              {([16, 20, 24] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  aria-pressed={previewSize === sz}
                  onClick={() => setPreviewSize(sz)}
                >
                  {sz}px
                </button>
              ))}
            </div>

            <div className="hobi-icon-segmented" role="group" aria-label={isHi ? "आइकन स्थिति" : "Icon state"}>
              <button
                type="button"
                aria-pressed={!previewActive}
                onClick={() => setPreviewActive(false)}
              >
                {isHi ? "आउटलाइन" : "Outline"}
              </button>
              <button
                type="button"
                aria-pressed={previewActive}
                onClick={() => setPreviewActive(true)}
              >
                {isHi ? "सक्रिय" : "Active"}
              </button>
            </div>

            <div className="hobi-icon-segmented" role="group" aria-label={isHi ? "स्ट्रोक मोटाई" : "Stroke width"}>
              {([1.5, 1.75, 2] as const).map((sw) => (
                <button
                  key={sw}
                  type="button"
                  aria-pressed={strokeWidth === sw}
                  onClick={() => setStrokeWidth(sw)}
                >
                  {sw}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Active Specimen Bar */}
      {selectedIcon && (
        <div className="hobi-icon-inspector">
          <div className="hobi-icon-inspector__preview">
            <div className="hobi-icon-inspector__box" ref={inspectorGlyphRef}>
              <selectedIcon.Component size={24} strokeWidth={strokeWidth} active={previewActive} />
            </div>
            <div>
              <div className="hobi-icon-inspector__title">{selectedIcon.exportName}</div>
              <div className="hobi-icon-inspector__sub">
                {categoryLabels[selectedIcon.category]} · 24×24 viewBox · {previewActive ? (isHi ? "सक्रिय" : "active") : (isHi ? "आउटलाइन" : "outline")} · stroke {strokeWidth}
              </div>
            </div>
          </div>

          <div className="hobi-icon-inspector__actions">
            <button
              type="button"
              className="hobi-icon-copy-btn"
              data-copied={copiedKey === "inspector:jsx" ? "true" : undefined}
              onClick={() =>
                void triggerCopy(
                  "inspector:jsx",
                  previewActive ? `<${selectedIcon.exportName} active />` : `<${selectedIcon.exportName} />`,
                  isHi ? `${selectedIcon.exportName} JSX कॉपी हो गया।` : `Copied <${selectedIcon.exportName}${previewActive ? " active" : ""} />.`,
                )
              }
            >
              {copiedKey === "inspector:jsx"
                ? (isHi ? "JSX कॉपी हुआ" : "Copied JSX")
                : (previewActive ? `<${selectedIcon.exportName} active />` : `<${selectedIcon.exportName} />`)}
            </button>
            <button
              type="button"
              className="hobi-icon-copy-btn"
              data-copied={copiedKey === "inspector:import" ? "true" : undefined}
              onClick={() =>
                void triggerCopy(
                  "inspector:import",
                  `import { ${selectedIcon.exportName} } from "@hobiui/icons";`,
                  isHi ? `${selectedIcon.exportName} इम्पोर्ट कॉपी हो गया।` : `Copied ${selectedIcon.exportName} import.`,
                )
              }
            >
              {copiedKey === "inspector:import" ? (isHi ? "इम्पोर्ट कॉपी हुआ" : "Copied Import") : (isHi ? "इम्पोर्ट कॉपी" : "Copy Import")}
            </button>
            <button
              type="button"
              className="hobi-icon-copy-btn"
              data-copied={copiedKey === "inspector:svg" ? "true" : undefined}
              onClick={copySvgMarkup}
            >
              {copiedKey === "inspector:svg" ? (isHi ? "SVG कॉपी हुआ" : "Copied SVG") : (isHi ? "SVG कॉपी" : "Copy SVG")}
            </button>
          </div>
        </div>
      )}

      {/* Shared-Hairline Grids */}
      {grouped.length === 0 ? (
        <div className="hobi-icon-empty">
          {docsStrings[activeLang].iconCatalog.emptyMessage(query)}
        </div>
      ) : (
        grouped.map(({ category, items }) => (
          <section key={category} className="hobi-icon-group">
            <header className="hobi-icon-group__header">
              <h3 className="hobi-icon-group__title">{categoryLabels[category]}</h3>
              <span className="hobi-icon-group__count">{items.length}</span>
            </header>

            <div className="hobi-icon-grid">
              {items.map((icon) => {
                const isCopied = copiedKey === `cell:${icon.exportName}`;
                const isSelected = selectedIcon?.exportName === icon.exportName;
                return (
                  <button
                    key={icon.exportName}
                    type="button"
                    className="hobi-icon-cell"
                    data-selected={isSelected ? "true" : undefined}
                    data-copied={isCopied ? "true" : undefined}
                    onClick={() => handleCellClick(icon)}
                    title={`${icon.exportName} — Click to copy JSX`}
                  >
                    <span className="hobi-icon-cell__badge" aria-hidden="true">
                      {isCopied ? (isHi ? "कॉपी हुआ" : "Copied") : (isHi ? "कॉपी" : "Copy")}
                    </span>
                    <span className="hobi-icon-cell__glyph">
                      <icon.Component size={previewSize} strokeWidth={strokeWidth} active={previewActive} aria-hidden="true" />
                    </span>
                    <span className="hobi-icon-cell__label">{icon.label}</span>
                  </button>
                );
              })}
            </div>
          </section>
        ))
      )}

      <span className="hobi-icon-catalog__live" role="status" aria-live="polite">
        {liveStatus}
      </span>
    </div>
  );
}

export default IconCatalog;
