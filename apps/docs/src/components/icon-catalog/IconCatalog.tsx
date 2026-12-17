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

function formatSvgMarkup(rawSvg: string): string {
  return rawSvg
    .replace(/><\/(circle|ellipse|line|path|polygon|polyline|rect)>/g, " />")
    .replace(/>\s*</g, ">\n<")
    .split("\n")
    .map((line) => (line.startsWith("<svg") || line.startsWith("</svg") ? line : `  ${line}`))
    .join("\n");
}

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
  const [codeTab, setCodeTab] = useState<"ts" | "svg">("ts");
  const [svgCode, setSvgCode] = useState<string>("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [liveStatus, setLiveStatus] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const inspectorGlyphRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | undefined>(undefined);

  const allIcons = useMemo<IconEntry[]>(() => {
    return Object.entries(HobiIcons)
      .filter(
        ([name, value]) =>
          name.endsWith("Icon") &&
          (typeof value === "function" || (typeof value === "object" && value !== null)),
      )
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

  useEffect(() => {
    const rawSvg = inspectorGlyphRef.current?.querySelector("svg")?.outerHTML;
    setSvgCode(rawSvg ? formatSvgMarkup(rawSvg) : "");
  }, [selectedIcon?.exportName, strokeWidth, previewActive]);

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

  const tsProps = [
    previewSize !== 20 ? `size={${previewSize}}` : "",
    strokeWidth !== 1.75 ? `strokeWidth={${strokeWidth}}` : "",
    previewActive ? "active" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const tsJsxLine = tsProps ? `<${selectedIcon.exportName} ${tsProps} />` : `<${selectedIcon.exportName} />`;
  const tsSnippet = `import { ${selectedIcon.exportName} } from "@hobiui/icons";\n\n${tsJsxLine}`;
  const activeCode = codeTab === "ts" ? tsSnippet : svgCode;

  const copyActiveCode = () => {
    if (!activeCode) return;
    const key = codeTab === "ts" ? "inspector:ts" : "inspector:svg";
    const announcement =
      codeTab === "ts"
        ? isHi
          ? `${selectedIcon.exportName} TypeScript कोड कॉपी हो गया।`
          : `Copied ${selectedIcon.exportName} TypeScript snippet.`
        : isHi
          ? `${selectedIcon.exportName} SVG कॉपी हो गया।`
          : `Copied ${selectedIcon.exportName} SVG markup.`;
    void triggerCopy(key, activeCode, announcement);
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
        <section
          className="hobi-icon-inspector"
          aria-label={isHi ? `${selectedIcon.exportName} आइकन कोड और SVG` : `${selectedIcon.exportName} snippet and SVG`}
        >
          <div className="hobi-icon-inspector__top">
            <div className="hobi-icon-inspector__preview">
              <div className="hobi-icon-inspector__box" ref={inspectorGlyphRef}>
                <selectedIcon.Component size={24} strokeWidth={strokeWidth} active={previewActive} />
              </div>
              <div className="hobi-icon-inspector__meta">
                <div className="hobi-icon-inspector__title">{selectedIcon.exportName}</div>
                <div className="hobi-icon-inspector__sub">
                  {categoryLabels[selectedIcon.category]} · 24×24 viewBox · {previewActive ? (isHi ? "सक्रिय" : "active") : (isHi ? "आउटलाइन" : "outline")} · stroke {strokeWidth}
                </div>
              </div>
            </div>

            <div className="hobi-icon-segmented hobi-icon-inspector__tabs" role="group" aria-label={isHi ? "कोड प्रारूप" : "Code format"}>
              <button
                type="button"
                aria-pressed={codeTab === "ts"}
                onClick={() => setCodeTab("ts")}
              >
                TS
              </button>
              <button
                type="button"
                aria-pressed={codeTab === "svg"}
                onClick={() => setCodeTab("svg")}
              >
                SVG
              </button>
            </div>
          </div>

          <div
            className="hobi-icon-inspector__code-row"
            onClick={(event) => {
              const target = event.target as HTMLElement;
              if (target.closest("button")) return;
              if (window.getSelection()?.toString()) return;
              copyActiveCode();
            }}
            title={isHi ? "कॉपी करने के लिए क्लिक करें" : "Click to copy"}
          >
            <pre className="hobi-icon-inspector__code">
              <code>{activeCode}</code>
            </pre>
            <div className="hobi-icon-inspector__copy-cluster">
              {(copiedKey === "inspector:ts" || copiedKey === "inspector:svg") && (
                <span className="hobi-icon-inspector__copied-pill" aria-hidden="true">
                  {isHi ? "कॉपी हुआ" : "Copied"}
                </span>
              )}
              <button
                type="button"
                className="hobi-icon-inspector__copy-icon"
                data-copied={copiedKey === "inspector:ts" || copiedKey === "inspector:svg" ? "true" : undefined}
                aria-label={
                  codeTab === "ts"
                    ? (isHi ? `${selectedIcon.exportName} TypeScript कोड कॉपी करें` : `Copy ${selectedIcon.exportName} TS snippet`)
                    : (isHi ? `${selectedIcon.exportName} SVG कॉपी करें` : `Copy ${selectedIcon.exportName} SVG`)
                }
                onClick={copyActiveCode}
              >
                {copiedKey === "inspector:ts" || copiedKey === "inspector:svg" ? (
                  <HobiIcons.CheckIcon size={15} aria-hidden="true" />
                ) : (
                  <HobiIcons.CopyIcon size={15} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </section>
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
