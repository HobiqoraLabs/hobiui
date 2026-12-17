import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Button,
  Checkbox,
  DataTable,
  Dialog,
  HobiProvider,
  Input,
  Radio,
  Select,
  Switch,
  Tabs,
  Tooltip,
  type ButtonSize,
  type ButtonStatus,
  type ButtonVariant,
  type DataTableColumn,
  type DialogSize,
  type DialogTone,
  type HobiDensityMode,
  type HobiRadiusMode,
  type IndianInputFormat,
  useHobiLocale,
} from "@hobiui/react";
import registryManifest from "../../../../../packages/registry/registry.json";
import CodeBlock from "../code-block/CodeBlock";
import "./ComponentPlayground.css";

const rawComponentSources = import.meta.glob(
  [
    "../../../../../packages/react/src/components/**/*.{ts,tsx,css}",
    "../../../../../packages/react/src/utils/**/*.ts",
  ],
  { query: "?raw", import: "default" },
) as Record<string, () => Promise<string>>;

type PreviewTheme = "light" | "dark";
type PreviewLang = "en" | "hi";

interface ComponentPlaygroundProps {
  title: string;
  description: string;
  controls: ReactNode;
  code: string | ((ctx: { lang: PreviewLang }) => string);
  registryComponent?: string | string[];
  tokenSummary?: string[];
  stacked?: boolean;
  children: ReactNode;
}

function getInitialPreviewTheme(): PreviewTheme {
  if (typeof document !== "undefined") {
    const attr = document.documentElement.getAttribute("data-theme");
    if (attr === "dark" || attr === "light") return attr;
  }
  if (typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

function formatTokenSnippet(
  theme: PreviewTheme,
  radius: HobiRadiusMode,
  density: HobiDensityMode,
  lang: PreviewLang,
  extraTokens?: string[],
): string {
  const palette = theme === "dark"
    ? {
        canvas: "#0E0E0D (Deep Graphite)",
        control: "#151514",
        ink: "#F4F3EE (Warm Bone)",
        accent: "#E5481F (International Vermilion)",
        hairline: "#282825",
      }
    : {
        canvas: "#F6F5F1 (Warm Bone)",
        control: "#FFFFFF",
        ink: "#181816 (Obsidian Ink)",
        accent: "#E5481F (International Vermilion)",
        hairline: "#DEDBD2",
      };

  const radiusVal = radius === "architectural" ? "2px" : "6px";
  const controlHeightMd = density === "compact" ? "32px" : "38px";

  return [
    `<HobiProvider`,
    `  locale="${lang === "hi" ? "hi-IN" : "en-IN"}"`,
    `  theme="${theme}"`,
    `  radius="${radius}"`,
    `  density="${density}"`,
    `>`,
    ``,
    `/* Active attribute selector */`,
    `[data-theme="${theme}"][data-radius="${radius}"][data-density="${density}"] {`,
    `  color-scheme: ${theme};`,
    `  --hobiui-color-surface-canvas: ${palette.canvas};`,
    `  --hobiui-color-surface-control: ${palette.control};`,
    `  --hobiui-color-brand: ${palette.ink};`,
    `  --hobiui-color-accent: ${palette.accent};`,
    `  --hobiui-color-border-hairline: ${palette.hairline};`,
    `  --hobiui-radius-control: ${radiusVal};`,
    `  --hobiui-control-height-md: ${controlHeightMd};`,
    ...(extraTokens && extraTokens.length > 0
      ? ["", "  /* Component tokens */", ...extraTokens.map((t) => `  ${t}`)]
      : []),
    `}`,
  ].join("\n");
}

function ComponentPlayground({
  title,
  description,
  controls,
  code,
  registryComponent,
  tokenSummary,
  stacked = false,
  children,
}: ComponentPlaygroundProps) {
  const { locale } = useHobiLocale();
  const outerLang: PreviewLang = locale.startsWith("hi") ? "hi" : "en";

  const [previewTheme, setPreviewTheme] = useState<PreviewTheme>(getInitialPreviewTheme);
  const [previewRadius, setPreviewRadius] = useState<HobiRadiusMode>("precision");
  const [previewDensity, setPreviewDensity] = useState<HobiDensityMode>("comfortable");
  const [previewLang, setPreviewLang] = useState<PreviewLang>(outerLang);
  const [inspectorTab, setInspectorTab] = useState<"code" | "tokens" | "source">("code");
  const [selectedSourceFile, setSelectedSourceFile] = useState<string>("");
  const [loadedSourceCode, setLoadedSourceCode] = useState<string>("");
  const toolbarRef = useRef<HTMLDivElement | null>(null);

  const registryFiles = useMemo(() => {
    if (!registryComponent) return [] as string[];
    const targets = Array.isArray(registryComponent) ? registryComponent : [registryComponent];
    const files: string[] = [];
    const seen = new Set<string>();
    for (const targetName of targets) {
      const entry = registryManifest.components.find((item) => item.name === targetName);
      if (!entry) continue;
      for (const file of entry.files) {
        if (!seen.has(file)) {
          seen.add(file);
          files.push(file);
        }
      }
    }
    return files;
  }, [registryComponent]);

  useEffect(() => {
    if (registryFiles.length > 0 && !registryFiles.includes(selectedSourceFile)) {
      setSelectedSourceFile(registryFiles[0]);
    }
  }, [registryFiles, selectedSourceFile]);

  useEffect(() => {
    if (inspectorTab !== "source" || !selectedSourceFile) return;
    const globKey = selectedSourceFile.replace(/^packages\/react\/src\//, "../../../../../packages/react/src/");
    const loader = rawComponentSources[globKey];
    if (!loader) {
      setLoadedSourceCode(`// Source file unavailable: ${selectedSourceFile}`);
      return;
    }
    let cancelled = false;
    void loader().then((content) => {
      if (!cancelled) setLoadedSourceCode(content);
    });
    return () => {
      cancelled = true;
    };
  }, [inspectorTab, selectedSourceFile]);

  useEffect(() => {
    setPreviewLang(outerLang);
  }, [outerLang]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const syncDocTheme = () => {
      const attr = document.documentElement.getAttribute("data-theme");
      if (attr === "dark" || attr === "light") {
        setPreviewTheme(attr);
      }
    };
    const observer = new MutationObserver(syncDocTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  // Roving tabindex fallback only when native focusgroup is unsupported.
  useEffect(() => {
    const bar = toolbarRef.current;
    if (!bar || "focusGroup" in HTMLElement.prototype) return;

    const buttons = Array.from(bar.querySelectorAll<HTMLButtonElement>("button"));
    if (buttons.length === 0) return;

    buttons.forEach((btn, idx) => {
      btn.tabIndex = idx === 0 ? 0 : -1;
    });

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof HTMLButtonElement) || !bar.contains(target)) return;
      buttons.forEach((btn) => {
        btn.tabIndex = btn === target ? 0 : -1;
      });
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (!(target instanceof HTMLButtonElement) || !bar.contains(target)) return;
      const idx = buttons.indexOf(target);
      if (idx === -1) return;

      const rtl = getComputedStyle(bar).direction === "rtl";
      let nextIdx: number | null = null;
      if (event.key === "ArrowRight") {
        nextIdx = (idx + (rtl ? -1 : 1) + buttons.length) % buttons.length;
      } else if (event.key === "ArrowLeft") {
        nextIdx = (idx + (rtl ? 1 : -1) + buttons.length) % buttons.length;
      } else if (event.key === "Home") {
        nextIdx = 0;
      } else if (event.key === "End") {
        nextIdx = buttons.length - 1;
      }

      if (nextIdx !== null) {
        event.preventDefault();
        buttons[nextIdx].focus();
      }
    };

    bar.addEventListener("focusin", onFocusIn);
    bar.addEventListener("keydown", onKeyDown);
    return () => {
      bar.removeEventListener("focusin", onFocusIn);
      bar.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const previewLocale = previewLang === "hi" ? "hi-IN" : "en-IN";
  const isOuterHi = outerLang === "hi";
  const tokenCode = formatTokenSnippet(previewTheme, previewRadius, previewDensity, previewLang, tokenSummary);
  const resolvedCode = typeof code === "function" ? code({ lang: previewLang }) : code;

  return (
    <section
      className={`component-playground${stacked ? " component-playground--stacked" : ""}`}
      aria-label={`${title} playground`}
    >
      <div className="component-playground__heading">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
      </div>

      <div
        ref={toolbarRef}
        className="component-playground__toolbar"
        role="toolbar"
        aria-label={isOuterHi ? "प्रीव्यू थीम, त्रिज्या, घनत्व व भाषा विकल्प" : "Preview theme, geometry, density, and language"}
        {...({ focusgroup: "toolbar wrap" } as Record<string, string>)}
      >
        <div className="component-playground__toolbar-group" role="group" aria-label="Color theme">
          <button
            type="button"
            className="component-playground__toolbar-btn"
            aria-pressed={previewTheme === "light"}
            onClick={() => setPreviewTheme("light")}
          >
            Light
          </button>
          <button
            type="button"
            className="component-playground__toolbar-btn"
            aria-pressed={previewTheme === "dark"}
            onClick={() => setPreviewTheme("dark")}
          >
            Dark
          </button>
        </div>

        <span className="component-playground__toolbar-sep" role="separator" aria-orientation="vertical" />

        <div className="component-playground__toolbar-group" role="group" aria-label="Corner radius">
          <button
            type="button"
            className="component-playground__toolbar-btn"
            aria-pressed={previewRadius === "precision"}
            onClick={() => setPreviewRadius("precision")}
          >
            Precision
          </button>
          <button
            type="button"
            className="component-playground__toolbar-btn"
            aria-pressed={previewRadius === "architectural"}
            onClick={() => setPreviewRadius("architectural")}
          >
            Architectural
          </button>
        </div>

        <span className="component-playground__toolbar-sep" role="separator" aria-orientation="vertical" />

        <div className="component-playground__toolbar-group" role="group" aria-label="Control density">
          <button
            type="button"
            className="component-playground__toolbar-btn"
            aria-pressed={previewDensity === "comfortable"}
            onClick={() => setPreviewDensity("comfortable")}
          >
            Comfort
          </button>
          <button
            type="button"
            className="component-playground__toolbar-btn"
            aria-pressed={previewDensity === "compact"}
            onClick={() => setPreviewDensity("compact")}
          >
            Compact
          </button>
        </div>

        <span className="component-playground__toolbar-sep" role="separator" aria-orientation="vertical" />

        <div className="component-playground__toolbar-group" role="group" aria-label="Preview language">
          <button
            type="button"
            className="component-playground__toolbar-btn"
            aria-pressed={previewLang === "en"}
            onClick={() => setPreviewLang("en")}
          >
            EN
          </button>
          <button
            type="button"
            className="component-playground__toolbar-btn"
            aria-pressed={previewLang === "hi"}
            onClick={() => setPreviewLang("hi")}
          >
            हिन्दी
          </button>
        </div>
      </div>

      <div className="component-playground__body">
        <div
          className="component-playground__preview"
          role="group"
          aria-label="Live preview"
          data-theme={previewTheme}
          data-radius={previewRadius}
          data-density={previewDensity}
          lang={previewLocale}
          dir="ltr"
        >
          <HobiProvider
            locale={previewLocale}
            theme={previewTheme}
            radius={previewRadius}
            density={previewDensity}
            wrap={false}
          >
            {children}
          </HobiProvider>
        </div>
        <fieldset className="component-playground__controls">
          <legend>{isOuterHi ? "प्रॉप्स बदलें" : "Adjust props"}</legend>
          {controls}
        </fieldset>
      </div>

      <div className="component-playground__code">
        <div className="component-playground__inspector-bar">
          <div className="component-playground__inspector-tabs" role="group" aria-label="Code and token inspector">
            <button
              type="button"
              aria-pressed={inspectorTab === "code"}
              onClick={() => setInspectorTab("code")}
            >
              React JSX
            </button>
            <button
              type="button"
              aria-pressed={inspectorTab === "tokens"}
              onClick={() => setInspectorTab("tokens")}
            >
              Live Tokens
            </button>
            {registryFiles.length > 0 && (
              <button
                type="button"
                aria-pressed={inspectorTab === "source"}
                onClick={() => setInspectorTab("source")}
              >
                {isOuterHi ? "कॉपी-पेस्ट स्रोत" : "Copy Source"}
              </button>
            )}
          </div>
          {inspectorTab === "source" && registryFiles.length > 0 && (
            <span className="component-playground__source-note">
              {isOuterHi ? "आवश्यक पैकेज: @hobiui/tokens" : "Requires @hobiui/tokens"}
            </span>
          )}
        </div>
        {inspectorTab === "source" && registryFiles.length > 0 && (
          <div className="component-playground__source-files" role="group" aria-label="Component source files">
            {registryFiles.map((file) => {
              const shortName = file.replace(/^packages\/react\/src\/(?:components\/[^/]+\/)?/, "");
              return (
                <button
                  key={file}
                  type="button"
                  className="component-playground__source-file"
                  aria-pressed={selectedSourceFile === file}
                  title={file}
                  onClick={() => setSelectedSourceFile(file)}
                >
                  {shortName}
                </button>
              );
            })}
          </div>
        )}
        <CodeBlock
          code={
            inspectorTab === "tokens"
              ? tokenCode
              : inspectorTab === "source"
                ? (loadedSourceCode || "// Loading source...")
                : resolvedCode
          }
          label={
            inspectorTab === "tokens"
              ? "Copy active CSS tokens"
              : inspectorTab === "source"
                ? `Copy ${selectedSourceFile.split("/").pop() ?? "source"}`
                : "Copy React example"
          }
        />
      </div>
    </section>
  );
}

function SelectControl({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <label className="component-playground__field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.currentTarget.value)}>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}

function ToggleControl({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="component-playground__toggle">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.currentTarget.checked)} />
      <span>{label}</span>
    </label>
  );
}

function TextControl({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="component-playground__field">
      <span>{label}</span>
      <input className="component-playground__text-control" value={value} onChange={(event) => onChange(event.currentTarget.value)} />
    </label>
  );
}

function ButtonPreviewInner({
  variant,
  size,
  status,
  holdToConfirm,
  led,
  shortcut,
  disabled,
}: {
  variant: ButtonVariant;
  size: ButtonSize;
  status: ButtonStatus;
  holdToConfirm: boolean;
  led: boolean;
  shortcut: boolean;
  disabled: boolean;
}) {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");
  const [confirmedCount, setConfirmedCount] = useState(0);

  return (
    <div style={{ display: "grid", gap: "10px", justifyItems: "center" }}>
      <Button
        variant={variant}
        size={size}
        status={status}
        holdToConfirm={holdToConfirm}
        led={led ? "emerald" : false}
        shortcut={shortcut ? "⌘⏎" : undefined}
        disabled={disabled}
        onConfirm={() => setConfirmedCount((c) => c + 1)}
      >
        {isHi ? (holdToConfirm ? "पुष्टि करने के लिए दबाए रखें" : "आवेदन जमा करें") : (holdToConfirm ? "Hold to confirm" : "Submit application")}
      </Button>
      {holdToConfirm && confirmedCount > 0 ? (
        <span className="component-playground__control-note">
          {isHi ? `पुष्टि हुई: ${confirmedCount} बार` : `Confirmed: ${confirmedCount}x`}
        </span>
      ) : null}
    </div>
  );
}

export function ButtonPlayground() {
  const [variant, setVariant] = useState<ButtonVariant>("solid");
  const [size, setSize] = useState<ButtonSize>("md");
  const [status, setStatus] = useState<ButtonStatus>("idle");
  const [holdToConfirm, setHoldToConfirm] = useState(false);
  const [led, setLed] = useState(false);
  const [shortcut, setShortcut] = useState(false);
  const [disabled, setDisabled] = useState(false);

  const code = `import { Button } from "@hobiui/react";\n\n<Button\n  variant="${variant}"\n  size="${size}"${status !== "idle" ? `\n  status="${status}"` : ""}${holdToConfirm ? "\n  holdToConfirm" : ""}${led ? '\n  led="emerald"' : ""}${shortcut ? '\n  shortcut="⌘⏎"' : ""}${disabled ? "\n  disabled" : ""}\n>\n  Submit application\n</Button>`;

  return (
    <ComponentPlayground
      title="Button"
      registryComponent="button"
      description="Tactile keycaps with Obsidian, Vermilion signal, status morphing, hold-to-confirm, LED, and shortcut chips."
      code={code}
      tokenSummary={[
        "--hobiui-color-brand: Obsidian Ink / Warm Bone;",
        "--hobiui-color-accent: International Vermilion;",
        "--hobiui-shadow-keycap: Tactile bevel depth;",
      ]}
      controls={(
        <>
          <SelectControl
            label="Variant"
            value={variant}
            options={["solid", "signal", "tactile", "hairline", "ghost", "destructive"]}
            onChange={(value) => setVariant(value as ButtonVariant)}
          />
          <SelectControl label="Size" value={size} options={["sm", "md", "lg"]} onChange={(value) => setSize(value as ButtonSize)} />
          <SelectControl label="Status" value={status} options={["idle", "loading", "success"]} onChange={(value) => setStatus(value as ButtonStatus)} />
          <ToggleControl label="Hold to confirm (1.2s)" checked={holdToConfirm} onChange={setHoldToConfirm} />
          <ToggleControl label="LED indicator" checked={led} onChange={setLed} />
          <ToggleControl label="Shortcut chip (⌘⏎)" checked={shortcut} onChange={setShortcut} />
          <ToggleControl label="Disabled" checked={disabled} onChange={setDisabled} />
        </>
      )}
    >
      <ButtonPreviewInner
        variant={variant}
        size={size}
        status={status}
        holdToConfirm={holdToConfirm}
        led={led}
        shortcut={shortcut}
        disabled={disabled}
      />
    </ComponentPlayground>
  );
}

type InputFormatOption = "none" | IndianInputFormat;

function InputPreviewInner({
  indianFormat,
  size,
  invalid,
  required,
  disabled,
}: {
  indianFormat: InputFormatOption;
  size: "sm" | "md" | "lg";
  invalid: boolean;
  required: boolean;
  disabled: boolean;
}) {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");
  const [value, setValue] = useState("");

  useEffect(() => {
    setValue("");
  }, [indianFormat]);

  const meta: Record<InputFormatOption, { labelEn: string; labelHi: string; placeholder: string; type: string }> = {
    none: { labelEn: "Applicant name", labelHi: "आवेदक का नाम", placeholder: isHi ? "आदित्य शर्मा" : "Aditya Sharma", type: "text" },
    aadhaar: { labelEn: "Aadhaar number (4-4-4)", labelHi: "आधार संख्या (4-4-4)", placeholder: "1234 5678 9012", type: "text" },
    pan: { labelEn: "PAN number", labelHi: "पैन संख्या (PAN)", placeholder: "ABCDE1234F", type: "text" },
    ifsc: { labelEn: "Bank IFSC code", labelHi: "बैंक IFSC कोड", placeholder: "SBIN0001234", type: "text" },
    pin: { labelEn: "Postal PIN code", labelHi: "पिन कोड", placeholder: "110001", type: "text" },
    mobile: { labelEn: "Mobile number", labelHi: "मोबाइल नंबर", placeholder: "98765 43210", type: "tel" },
  };

  const active = meta[indianFormat];

  return (
    <form className="component-playground__input-demo" onSubmit={(event) => event.preventDefault()}>
      <label htmlFor="playground-input">{isHi ? active.labelHi : active.labelEn}</label>
      <Input
        id="playground-input"
        name={`demo-${indianFormat}`}
        type={active.type}
        size={size}
        invalid={invalid}
        indianFormat={indianFormat === "none" ? undefined : indianFormat}
        tabularNums={indianFormat !== "none"}
        startAddon={indianFormat === "mobile" ? "+91" : indianFormat === "none" ? undefined : "IN"}
        value={value}
        onChange={(event) => setValue(event.currentTarget.value)}
        required={required}
        disabled={disabled}
        placeholder={active.placeholder}
        aria-describedby="playground-input-hint"
      />
      <span id="playground-input-hint">
        {isHi ? "अंकीय मानों में स्वचालित प्रारूप और tabular-nums लागू होता है।" : "Uses recessed surface well, hairline ring, and tabular-nums."}
      </span>
    </form>
  );
}

export function InputPlayground() {
  const [indianFormat, setIndianFormat] = useState<InputFormatOption>("aadhaar");
  const [size, setSize] = useState<"sm" | "md" | "lg">("md");
  const [invalid, setInvalid] = useState(false);
  const [required, setRequired] = useState(true);
  const [disabled, setDisabled] = useState(false);

  const code = `import { Input } from "@hobiui/react";\n\n<Input\n  id="applicant-field"\n  ${indianFormat !== "none" ? `indianFormat="${indianFormat}"\n  tabularNums\n  startAddon="${indianFormat === "mobile" ? "+91" : "IN"}"` : 'type="text"'}${size !== "md" ? `\n  size="${size}"` : ""}${invalid ? "\n  invalid" : ""}${required ? "\n  required" : ""}${disabled ? "\n  disabled" : ""}\n/>`;

  return (
    <ComponentPlayground
      title="Input"
      registryComponent="input"
      description="Recessed control well with Indian identifier formatting (Aadhaar, PAN, IFSC, PIN, Mobile) and tabular figures."
      code={code}
      tokenSummary={[
        "--hobiui-color-surface-recessed: Recessed well;",
        "--hobiui-font-variant-numeric: tabular-nums;",
      ]}
      controls={(
        <>
          <SelectControl
            label="Indian format"
            value={indianFormat}
            options={["none", "aadhaar", "pan", "ifsc", "pin", "mobile"]}
            onChange={(value) => setIndianFormat(value as InputFormatOption)}
          />
          <SelectControl
            label="Size"
            value={size}
            options={["sm", "md", "lg"]}
            onChange={(value) => setSize(value as "sm" | "md" | "lg")}
          />
          <ToggleControl label="Invalid" checked={invalid} onChange={setInvalid} />
          <ToggleControl label="Required" checked={required} onChange={setRequired} />
          <ToggleControl label="Disabled" checked={disabled} onChange={setDisabled} />
        </>
      )}
    >
      <InputPreviewInner
        indianFormat={indianFormat}
        size={size}
        invalid={invalid}
        required={required}
        disabled={disabled}
      />
    </ComponentPlayground>
  );
}

type DialogScenario = "notice" | "signup" | "review";

function DialogPreviewInner({
  scenario,
  size,
  tone,
  showDescription,
  closeOnBackdrop,
  closeOnEscape,
}: {
  scenario: DialogScenario;
  size: DialogSize;
  tone: DialogTone;
  showDescription: boolean;
  closeOnBackdrop: boolean;
  closeOnEscape: boolean;
}) {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");
  const [open, setOpen] = useState(false);
  const [lastOutcome, setLastOutcome] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const formId = "playground-dialog-signup-form";

  const copy = {
    notice: {
      trigger: isHi ? "महत्वपूर्ण पुष्टि खोलें" : "Open confirmation",
      title: isHi ? "एक्सेस टोकन रद्द करें?" : "Revoke workspace token?",
      desc: isHi ? "यह क्रिया तुरंत सभी सक्रिय एकीकरण रोक देगी।" : "This immediately disconnects active webhooks and CLI sessions.",
      body: isHi
        ? "टोकन रद्द होने के बाद आपकी टीम को परिनियोजन जारी रखने के लिए नया टोकन बनाना होगा।"
        : "Once revoked, linked CI pipelines will fail until a replacement token is issued.",
      cancel: isHi ? "रद्द करें" : "Keep active",
      confirm: isHi ? "टोकन रद्द करें" : "Revoke token",
    },
    signup: {
      trigger: isHi ? "साइन-अप फ़ॉर्म खोलें" : "Open sign-up dialog",
      title: isHi ? "सदस्य खाता पंजीकरण" : "Create workspace account",
      desc: isHi ? "साइन-अप पूरा करने के लिए विवरण दर्ज करें।" : "Enter member details to provision portal access.",
      cancel: isHi ? "रद्द करें" : "Cancel",
      confirm: isHi ? "पंजीकरण जमा करें" : "Submit registration",
    },
    review: {
      trigger: isHi ? "लंबा समीक्षा डायलॉग खोलें" : "Open detailed review",
      title: isHi ? "अनुपालन और डेटा नीति समीक्षा" : "Compliance & Data Policy Review",
      desc: isHi ? "स्थिर हेडर व फ़ुटर के साथ स्क्रॉल करने योग्य सामग्री।" : "Scrollable multi-section dialog with pinned header and footer.",
      cancel: isHi ? "बंद करें" : "Close",
      confirm: isHi ? "स्वीकार करें व आगे बढ़ें" : "Accept & continue",
    },
  }[scenario];

  return (
    <div style={{ display: "grid", justifyItems: "center", gap: "8px" }}>
      <Button variant={tone === "danger" ? "signal" : "tactile"} onClick={() => setOpen(true)}>
        {copy.trigger}
      </Button>
      {lastOutcome && (
        <span className="component-playground__control-note" role="status">
          {lastOutcome}
        </span>
      )}
      <Dialog
        open={open}
        onOpenChange={setOpen}
        size={size}
        tone={tone}
        closeOnBackdrop={closeOnBackdrop}
        closeOnEscape={closeOnEscape}
        title={copy.title}
        description={showDescription ? copy.desc : undefined}
        footer={
          scenario === "signup" ? (
            <>
              <Button variant="hairline" onClick={() => setOpen(false)}>
                {copy.cancel}
              </Button>
              <Button form={formId} type="submit" variant={tone === "danger" ? "signal" : "solid"}>
                {copy.confirm}
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="hairline"
                autoFocus={tone === "danger"}
                data-autofocus={tone === "danger" ? "true" : undefined}
                onClick={() => setOpen(false)}
              >
                {copy.cancel}
              </Button>
              <Button
                variant={tone === "danger" ? "signal" : "solid"}
                onClick={() => {
                  setLastOutcome(isHi ? `${copy.title} — स्वीकृत` : `${copy.title} — confirmed`);
                  setOpen(false);
                }}
              >
                {copy.confirm}
              </Button>
            </>
          )
        }
      >
        {scenario === "notice" && <p style={{ margin: 0 }}>{copy.body}</p>}
        {scenario === "signup" && (
          <form
            id={formId}
            style={{ display: "grid", gap: "12px" }}
            onSubmit={(event) => {
              event.preventDefault();
              setLastOutcome(
                isHi
                  ? `पंजीकरण प्राप्त: ${fullName || "अतिथि"}`
                  : `Registration submitted for ${fullName || "Member"}`,
              );
              setFullName("");
              setMobile("");
              setOpen(false);
            }}
          >
            <label style={{ display: "grid", gap: "4px", fontSize: "0.875rem", fontWeight: 600 }}>
              <span>{isHi ? "पूरा नाम" : "Full name"}</span>
              <Input
                autoFocus
                data-autofocus="true"
                required
                placeholder={isHi ? "अमन सिंह" : "Ananya Sharma"}
                value={fullName}
                onChange={(e) => setFullName(e.currentTarget.value)}
              />
            </label>
            <label style={{ display: "grid", gap: "4px", fontSize: "0.875rem", fontWeight: 600 }}>
              <span>{isHi ? "मोबाइल नंबर" : "Mobile number"}</span>
              <Input
                indianFormat="mobile"
                required
                placeholder="+91 98765 43210"
                value={mobile}
                onChange={(e) => setMobile(e.currentTarget.value)}
              />
            </label>
            <Checkbox label={isHi ? "मैं सेवा की शर्तों से सहमत हूँ।" : "I confirm the member directory policy."} defaultChecked />
          </form>
        )}
        {scenario === "review" && (
          <div style={{ display: "grid", gap: "12px" }}>
            <p style={{ margin: 0 }}>
              {isHi
                ? "1. ऑडिट लॉग और रिकॉर्ड प्रतिधारण: सभी अनुमोदन अनुरोध समय-चिह्न और विभाग कोड के साथ सुरक्षित रखे जाते हैं।"
                : "1. Audit Retention: Every approval event is recorded with timestamp, actor ID, and workspace jurisdiction."}
            </p>
            <p style={{ margin: 0 }}>
              {isHi
                ? "2. डेटा निवास: सभी नागरिक व संस्थागत दस्तावेज़ एन्क्रिप्टेड क्षेत्रीय संग्रहण में ही रहते हैं।"
                : "2. Data Residency: Uploaded verification artifacts remain inside encrypted regional storage clusters."}
            </p>
            <p style={{ margin: 0 }}>
              {isHi
                ? "3. अभिगम नियंत्रण: संवेदनशील संचालन के लिए दोहरी स्वीकृति और स्पष्ट ESC/फ़ॉर्म रद्दीकरण नियम लागू हैं।"
                : "3. Access Controls: Privileged updates enforce session validation, safe cancel focus, and explicit confirmation."}
            </p>
            <p style={{ margin: 0 }}>
              {isHi
                ? "4. निरंतर निगरानी: लंबी सामग्री होने पर भी ऊपरी शीर्षक और निचले एक्शन बटन हमेशा दृश्यमान रहते हैं।"
                : "4. Scroll Containment: Even with lengthy checklists, header ESC control and footer actions stay pinned in view."}
            </p>
            <Checkbox label={isHi ? "मैंने उपरोक्त सभी नीति बिंदु पढ़ लिए हैं।" : "I have reviewed all compliance sections."} />
          </div>
        )}
      </Dialog>
    </div>
  );
}

export function DialogPlayground() {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");
  const [scenario, setScenario] = useState<DialogScenario>("signup");
  const [size, setSize] = useState<DialogSize>("md");
  const [tone, setTone] = useState<DialogTone>("default");
  const [showDescription, setShowDescription] = useState(true);
  const [closeOnBackdrop, setCloseOnBackdrop] = useState(false);
  const [closeOnEscape, setCloseOnEscape] = useState(true);

  const handleScenarioChange = (next: DialogScenario) => {
    setScenario(next);
    if (next === "notice") {
      setSize("sm");
      setTone("danger");
    } else if (next === "signup") {
      setSize("md");
      setTone("default");
    } else {
      setSize("lg");
      setTone("default");
    }
  };

  const code = ({ lang }: { lang: PreviewLang }) => {
    const hi = lang === "hi";
    const extraProps = [
      size !== "md" ? `\n        size="${size}"` : "",
      tone !== "default" ? `\n        tone="${tone}"` : "",
      closeOnBackdrop ? "\n        closeOnBackdrop" : "",
      !closeOnEscape ? "\n        closeOnEscape={false}" : "",
    ].join("");

    if (scenario === "signup") {
      return `import { useState } from "react";
import { Button, Dialog, Input } from "@hobiui/react";

function SignupDialogExample() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>${hi ? "साइन-अप फ़ॉर्म खोलें" : "Open sign-up dialog"}</Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}${extraProps}
        title="${hi ? "सदस्य खाता पंजीकरण" : "Create workspace account"}"${showDescription ? `\n        description="${hi ? "साइन-अप पूरा करने के लिए विवरण दर्ज करें।" : "Enter member details to provision portal access."}"` : ""}
        footer={
          <>
            <Button variant="hairline" onClick={() => setOpen(false)}>${hi ? "रद्द करें" : "Cancel"}</Button>
            <Button form="signup-form" type="submit">${hi ? "पंजीकरण जमा करें" : "Submit registration"}</Button>
          </>
        }
      >
        <form id="signup-form" onSubmit={(e) => { e.preventDefault(); setOpen(false); }}>
          <Input autoFocus required placeholder="${hi ? "पूरा नाम" : "Full name"}" />
        </form>
      </Dialog>
    </>
  );
}`;
    }

    const title = scenario === "notice"
      ? (hi ? "एक्सेस टोकन रद्द करें?" : "Revoke workspace token?")
      : (hi ? "अनुपालन और डेटा नीति समीक्षा" : "Compliance & Data Policy Review");
    const desc = scenario === "notice"
      ? (hi ? "यह क्रिया तुरंत सभी सक्रिय एकीकरण रोक देगी।" : "This immediately disconnects active webhooks and CLI sessions.")
      : (hi ? "स्थिर हेडर व फ़ुटर के साथ स्क्रॉल करने योग्य सामग्री।" : "Scrollable multi-section dialog with pinned header and footer.");
    const bodyText = scenario === "notice"
      ? (hi ? "टोकन रद्द होने के बाद आपकी टीम को नया टोकन बनाना होगा।" : "Linked CI pipelines will fail until a replacement token is issued.")
      : (hi ? "समीक्षा के बाद नीचे दिए गए बटन से पुष्टि करें।" : "Review every policy section before accepting.");

    return `import { useState } from "react";
import { Button, Dialog } from "@hobiui/react";

function DialogExample() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>${hi ? "डायलॉग खोलें" : "Open dialog"}</Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}${extraProps}
        title="${title}"${showDescription ? `\n        description="${desc}"` : ""}
        footer={
          <>
            <Button variant="hairline" onClick={() => setOpen(false)}>${hi ? "रद्द करें" : "Cancel"}</Button>
            <Button variant="${tone === "danger" ? "signal" : "solid"}" onClick={() => setOpen(false)}>${hi ? "पुष्टि करें" : "Confirm"}</Button>
          </>
        }
      >
        ${bodyText}
      </Dialog>
    </>
  );
}`;
  };

  return (
    <ComponentPlayground
      title="Dialog"
      registryComponent="dialog"
      description={
        isHi
          ? "आकार (sm/md/lg), टोन, स्थिर हेडर/फ़ुटर और साइन-अप व चेतावनी परिदृश्य जांचें।"
          : "Native top-layer modal supporting size presets, danger tone, pinned scrolling, sign-up forms, and ESC/backdrop rules."
      }
      code={code}
      controls={(
        <>
          <SelectControl
            label={isHi ? "परिदृश्य (Scenario)" : "Scenario"}
            value={scenario}
            options={["signup", "notice", "review"]}
            onChange={(v) => handleScenarioChange(v as DialogScenario)}
          />
          <SelectControl
            label={isHi ? "आकार (Size)" : "Size"}
            value={size}
            options={["sm", "md", "lg"]}
            onChange={(v) => setSize(v as DialogSize)}
          />
          <SelectControl
            label={isHi ? "टोन (Tone)" : "Tone"}
            value={tone}
            options={["default", "danger"]}
            onChange={(v) => setTone(v as DialogTone)}
          />
          <ToggleControl label={isHi ? "विवरण दिखाएं" : "Show description"} checked={showDescription} onChange={setShowDescription} />
          <ToggleControl label={isHi ? "बैकड्रॉप क्लिक से बंद" : "Close on backdrop"} checked={closeOnBackdrop} onChange={setCloseOnBackdrop} />
          <ToggleControl label={isHi ? "Escape से बंद" : "Close on Escape"} checked={closeOnEscape} onChange={setCloseOnEscape} />
        </>
      )}
    >
      <DialogPreviewInner
        scenario={scenario}
        size={size}
        tone={tone}
        showDescription={showDescription}
        closeOnBackdrop={closeOnBackdrop}
        closeOnEscape={closeOnEscape}
      />
    </ComponentPlayground>
  );
}

function SelectPreviewInner({
  preset,
  value,
  onValueChange,
  size,
  invalid,
  disabled,
}: {
  preset: "custom" | "indian-states";
  value: string;
  onValueChange: (value: string) => void;
  size: "sm" | "md" | "lg";
  invalid: boolean;
  disabled: boolean;
}) {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  return (
    <div className="component-playground__input-demo">
      <label htmlFor="playground-select">
        {preset === "indian-states" ? (isHi ? "राज्य / केंद्र शासित प्रदेश" : "State / Union Territory") : (isHi ? "टीम चुनें" : "Team")}
      </label>
      {preset === "indian-states" ? (
        <Select
          id="playground-select"
          preset="indian-states"
          size={size}
          invalid={invalid}
          value={value}
          disabled={disabled}
          onChange={(event) => onValueChange(event.currentTarget.value)}
        />
      ) : (
        <Select
          id="playground-select"
          size={size}
          invalid={invalid}
          value={value}
          disabled={disabled}
          onChange={(event) => onValueChange(event.currentTarget.value)}
        >
          <option value="docs">{isHi ? "दस्तावेज़" : "Documentation"}</option>
          <option value="design">{isHi ? "डिज़ाइन प्रणाली" : "Design systems"}</option>
          <option value="platform">{isHi ? "प्लेटफ़ॉर्म" : "Platform"}</option>
        </Select>
      )}
    </div>
  );
}

export function SelectPlayground() {
  const [preset, setPreset] = useState<"custom" | "indian-states">("indian-states");
  const [value, setValue] = useState("DL");
  const [size, setSize] = useState<"sm" | "md" | "lg">("md");
  const [invalid, setInvalid] = useState(false);
  const [disabled, setDisabled] = useState(false);

  const handlePresetChange = (nextPreset: "custom" | "indian-states") => {
    setPreset(nextPreset);
    setValue(nextPreset === "indian-states" ? "DL" : "docs");
  };

  const sharedProps = `${size !== "md" ? ` size="${size}"` : ""}${invalid ? " invalid" : ""}${disabled ? " disabled" : ""}`;
  const code = ({ lang }: { lang: PreviewLang }) => {
    const isHi = lang === "hi";
    if (preset === "indian-states") {
      return `import { Select } from "@hobiui/react";\n\n<Select id="state-select" preset="indian-states" defaultValue="${value}"${sharedProps} />`;
    }
    return `import { Select } from "@hobiui/react";\n\n<Select id="team-select" defaultValue="${value}"${sharedProps}>\n  <option value="docs">${isHi ? "दस्तावेज़" : "Documentation"}</option>\n  <option value="design">${isHi ? "डिज़ाइन प्रणाली" : "Design systems"}</option>\n  <option value="platform">${isHi ? "प्लेटफ़ॉर्म" : "Platform"}</option>\n</Select>`;
  };

  return (
    <ComponentPlayground
      title="Select"
      registryComponent="select"
      description="Native select control with branded top-layer picker and localized 36 Indian States & Union Territories preset."
      code={code}
      controls={(
        <>
          <SelectControl
            label="Mode"
            value={preset}
            options={["indian-states", "custom"]}
            onChange={(v) => handlePresetChange(v as "custom" | "indian-states")}
          />
          <SelectControl
            label="Size"
            value={size}
            options={["sm", "md", "lg"]}
            onChange={(v) => setSize(v as "sm" | "md" | "lg")}
          />
          <ToggleControl label="Invalid" checked={invalid} onChange={setInvalid} />
          <ToggleControl label="Disabled" checked={disabled} onChange={setDisabled} />
        </>
      )}
    >
      <SelectPreviewInner
        preset={preset}
        value={value}
        onValueChange={setValue}
        size={size}
        invalid={invalid}
        disabled={disabled}
      />
    </ComponentPlayground>
  );
}

function CheckboxPreviewInner({
  checked,
  onCheckedChange,
  indeterminate,
  invalid,
  disabled,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  indeterminate: boolean;
  invalid: boolean;
  disabled: boolean;
}) {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  return (
    <Checkbox
      label={isHi ? "सेवा संबंधी ईमेल अपडेट भेजें" : "Send me service updates"}
      description={isHi ? "आप इस प्राथमिकता को बाद में कभी भी बदल सकते हैं।" : "You can change this preference later."}
      checked={checked}
      indeterminate={indeterminate}
      invalid={invalid}
      disabled={disabled}
      onChange={(event) => onCheckedChange(event.currentTarget.checked)}
    />
  );
}

export function CheckboxPlayground() {
  const [checked, setChecked] = useState(true);
  const [indeterminate, setIndeterminate] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [disabled, setDisabled] = useState(false);

  const code = ({ lang }: { lang: PreviewLang }) => {
    const isHi = lang === "hi";
    return `import { Checkbox } from "@hobiui/react";\n\n<Checkbox\n  label="${isHi ? "सेवा संबंधी ईमेल अपडेट भेजें" : "Send me service updates"}"\n  description="${isHi ? "आप इस प्राथमिकता को बाद में कभी भी बदल सकते हैं।" : "You can change this preference later."}"${checked ? "\n  defaultChecked" : ""}${indeterminate ? "\n  indeterminate" : ""}${invalid ? "\n  invalid" : ""}${disabled ? "\n  disabled" : ""}\n/>`;
  };

  return (
    <ComponentPlayground
      title="Checkbox"
      registryComponent="checkbox"
      description="Custom hairline checkmark with true indeterminate state, validation styling, and density-aware hit target."
      code={code}
      controls={(
        <>
          <ToggleControl label="Indeterminate" checked={indeterminate} onChange={setIndeterminate} />
          <ToggleControl label="Invalid" checked={invalid} onChange={setInvalid} />
          <ToggleControl label="Disabled" checked={disabled} onChange={setDisabled} />
        </>
      )}
    >
      <CheckboxPreviewInner
        checked={checked}
        onCheckedChange={setChecked}
        indeterminate={indeterminate}
        invalid={invalid}
        disabled={disabled}
      />
    </ComponentPlayground>
  );
}

function RadioPreviewInner({
  plan,
  onPlanChange,
  showDescription,
  invalid,
  disabled,
}: {
  plan: "standard" | "team";
  onPlanChange: (plan: "standard" | "team") => void;
  showDescription: boolean;
  invalid: boolean;
  disabled: boolean;
}) {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  return (
    <fieldset className="component-playground__radio-group">
      <legend>{isHi ? "सदस्यता योजना" : "Plan"}</legend>
      <Radio
        name="plan"
        value="standard"
        label={isHi ? "मानक (Standard)" : "Standard"}
        description={showDescription ? (isHi ? "व्यक्तिगत पोर्टल परियोजनाओं के लिए।" : "For individual projects.") : undefined}
        invalid={invalid}
        disabled={disabled}
        checked={plan === "standard"}
        onChange={() => onPlanChange("standard")}
      />
      <Radio
        name="plan"
        value="team"
        label={isHi ? "टीम (Team)" : "Team"}
        description={showDescription ? (isHi ? "साझा कार्यक्षेत्रों के लिए।" : "For shared workspaces.") : undefined}
        invalid={invalid}
        disabled={disabled}
        checked={plan === "team"}
        onChange={() => onPlanChange("team")}
      />
    </fieldset>
  );
}

export function RadioPlayground() {
  const [plan, setPlan] = useState<"standard" | "team">("standard");
  const [showDescription, setShowDescription] = useState(true);
  const [invalid, setInvalid] = useState(false);
  const [disabled, setDisabled] = useState(false);

  const code = ({ lang }: { lang: PreviewLang }) => {
    const isHi = lang === "hi";
    const extraProps = `${invalid ? " invalid" : ""}${disabled ? " disabled" : ""}`;
    const stdDesc = showDescription ? ` description="${isHi ? "व्यक्तिगत पोर्टल परियोजनाओं के लिए।" : "For individual projects."}"` : "";
    const teamDesc = showDescription ? ` description="${isHi ? "साझा कार्यक्षेत्रों के लिए।" : "For shared workspaces."}"` : "";
    return `import { Radio } from "@hobiui/react";\n\n<fieldset>\n  <legend>${isHi ? "सदस्यता योजना" : "Plan"}</legend>\n  <Radio name="plan" value="standard" label="${isHi ? "मानक (Standard)" : "Standard"}"${stdDesc}${plan === "standard" ? " defaultChecked" : ""}${extraProps} />\n  <Radio name="plan" value="team" label="${isHi ? "टीम (Team)" : "Team"}"${teamDesc}${plan === "team" ? " defaultChecked" : ""}${extraProps} />\n</fieldset>`;
  };

  return (
    <ComponentPlayground
      title="Radio group"
      registryComponent="radio"
      description="Exclusive single choice with hardware dial geometry, invalid/disabled states, and density-aware hit targets."
      code={code}
      controls={(
        <>
          <ToggleControl label="Show description" checked={showDescription} onChange={setShowDescription} />
          <ToggleControl label="Invalid" checked={invalid} onChange={setInvalid} />
          <ToggleControl label="Disabled" checked={disabled} onChange={setDisabled} />
        </>
      )}
    >
      <RadioPreviewInner
        plan={plan}
        onPlanChange={setPlan}
        showDescription={showDescription}
        invalid={invalid}
        disabled={disabled}
      />
    </ComponentPlayground>
  );
}

function SwitchPreviewInner({
  enabled,
  onEnabledChange,
  tone,
  invalid,
  disabled,
}: {
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  tone: "brand" | "signal";
  invalid: boolean;
  disabled: boolean;
}) {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  return (
    <Switch
      label={isHi ? "ईमेल और SMS सूचनाएं" : "Email notifications"}
      description={isHi ? "आवेदन स्थिति की त्वरित जानकारी प्राप्त करें।" : "Receive important account updates."}
      tone={tone}
      invalid={invalid}
      disabled={disabled}
      checked={enabled}
      onChange={(event) => onEnabledChange(event.currentTarget.checked)}
    />
  );
}

export function SwitchPlayground() {
  const [enabled, setEnabled] = useState(true);
  const [tone, setTone] = useState<"brand" | "signal">("brand");
  const [invalid, setInvalid] = useState(false);
  const [disabled, setDisabled] = useState(false);

  const code = ({ lang }: { lang: PreviewLang }) => {
    const isHi = lang === "hi";
    return `import { Switch } from "@hobiui/react";\n\n<Switch\n  label="${isHi ? "ईमेल और SMS सूचनाएं" : "Email notifications"}"\n  description="${isHi ? "आवेदन स्थिति की त्वरित जानकारी प्राप्त करें।" : "Receive important account updates."}"${tone === "signal" ? '\n  tone="signal"' : ""}${enabled ? "\n  defaultChecked" : ""}${invalid ? "\n  invalid" : ""}${disabled ? "\n  disabled" : ""}\n/>`;
  };

  return (
    <ComponentPlayground
      title="Switch"
      registryComponent="switch"
      description="Physical rocker toggle with role=switch, Obsidian or Vermilion active tone, and invalid/disabled states."
      code={code}
      controls={(
        <>
          <SelectControl
            label="Tone"
            value={tone}
            options={["brand", "signal"]}
            onChange={(v) => setTone(v as "brand" | "signal")}
          />
          <ToggleControl label="Invalid" checked={invalid} onChange={setInvalid} />
          <ToggleControl label="Disabled" checked={disabled} onChange={setDisabled} />
        </>
      )}
    >
      <SwitchPreviewInner
        enabled={enabled}
        onEnabledChange={setEnabled}
        tone={tone}
        invalid={invalid}
        disabled={disabled}
      />
    </ComponentPlayground>
  );
}

function TabsPreviewInner({
  orientation,
  includeDisabled,
}: {
  orientation: "horizontal" | "vertical";
  includeDisabled: boolean;
}) {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  return (
    <Tabs
      aria-label={isHi ? "कार्यक्षेत्र सेटिंग्स" : "Workspace settings"}
      orientation={orientation}
      items={[
        {
          value: "profile",
          label: isHi ? "प्रोफ़ाइल" : "Profile",
          content: <p>{isHi ? "अपना नाम और संपर्क विवरण अपडेट करें।" : "Manage your profile."}</p>,
        },
        {
          value: "security",
          label: isHi ? "सुरक्षा" : "Security",
          content: <p>{isHi ? "साइन-इन सत्र और प्रमाणीकरण जांचें।" : "Review sign-in settings."}</p>,
        },
        {
          value: "billing",
          label: isHi ? "बिलिंग व शुल्क" : "Billing",
          disabled: includeDisabled,
          content: <p>{isHi ? "योजना और रसीद इतिहास देखें।" : "Manage your plan."}</p>,
        },
      ]}
    />
  );
}

export function TabsPlayground() {
  const [orientation, setOrientation] = useState<"horizontal" | "vertical">("horizontal");
  const [includeDisabled, setIncludeDisabled] = useState(false);

  const code = ({ lang }: { lang: PreviewLang }) => {
    const hi = lang === "hi";
    return `import { Tabs } from "@hobiui/react";

<Tabs
  aria-label="${hi ? "कार्यक्षेत्र सेटिंग्स" : "Workspace settings"}"
  orientation="${orientation}"
  items={[
    { value: "profile", label: "${hi ? "प्रोफ़ाइल" : "Profile"}", content: "${hi ? "अपना नाम और संपर्क विवरण अपडेट करें।" : "Manage your profile."}" },
    { value: "security", label: "${hi ? "सुरक्षा" : "Security"}", content: "${hi ? "साइन-इन सत्र और प्रमाणीकरण जांचें।" : "Review sign-in settings."}" },
    { value: "billing", label: "${hi ? "बिलिंग व शुल्क" : "Billing"}"${includeDisabled ? ", disabled: true" : ""}, content: "${hi ? "योजना और रसीद इतिहास देखें।" : "Manage your plan."}" },
  ]}
/>`;
  };

  return (
    <ComponentPlayground
      title="Tabs"
      registryComponent="tabs"
      description="Sliding 2px International Vermilion active indicator, roving arrow-key navigation, and adaptive mobile orientation."
      code={code}
      controls={(
        <>
          <SelectControl
            label="Orientation"
            value={orientation}
            options={["horizontal", "vertical"]}
            onChange={(v) => setOrientation(v as "horizontal" | "vertical")}
          />
          <ToggleControl label="Disable 3rd tab" checked={includeDisabled} onChange={setIncludeDisabled} />
        </>
      )}
    >
      <TabsPreviewInner orientation={orientation} includeDisabled={includeDisabled} />
    </ComponentPlayground>
  );
}

function TooltipPreviewInner({
  content,
  showShortcut,
  placement,
}: {
  content: string;
  showShortcut: boolean;
  placement: "top" | "bottom";
}) {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  return (
    <Tooltip
      content={isHi ? (content === "Opens workspace settings" ? "कार्यक्षेत्र सेटिंग्स खोलता है" : content) : content}
      shortcut={showShortcut ? "⌘," : undefined}
      placement={placement}
    >
      <Button variant="hairline">{isHi ? "सेटिंग्स" : "Settings"}</Button>
    </Tooltip>
  );
}

export function TooltipPlayground() {
  const [content, setContent] = useState("Opens workspace settings");
  const [showShortcut, setShowShortcut] = useState(true);
  const [placement, setPlacement] = useState<"top" | "bottom">("top");

  const code = ({ lang }: { lang: PreviewLang }) => {
    const hi = lang === "hi";
    const resolvedContent = hi && content === "Opens workspace settings" ? "कार्यक्षेत्र सेटिंग्स खोलता है" : content;
    return `import { Button, Tooltip } from "@hobiui/react";

<Tooltip
  content="${resolvedContent.replaceAll('"', '\\"')}"${showShortcut ? '\n  shortcut="⌘,"' : ""}${placement !== "top" ? `\n  placement="${placement}"` : ""}
>
  <Button variant="hairline">${hi ? "सेटिंग्स" : "Settings"}</Button>
</Tooltip>`;
  };

  return (
    <ComponentPlayground
      title="Tooltip"
      registryComponent="tooltip"
      description="Inverted keycap tooltip with optional shortcut hint, placement, and Escape dismissal."
      code={code}
      controls={(
        <>
          <TextControl label="Tooltip text" value={content} onChange={setContent} />
          <SelectControl
            label="Placement"
            value={placement}
            options={["top", "bottom"]}
            onChange={(v) => setPlacement(v as "top" | "bottom")}
          />
          <ToggleControl label="Shortcut hint (⌘,)" checked={showShortcut} onChange={setShowShortcut} />
        </>
      )}
    >
      <TooltipPreviewInner content={content} showShortcut={showShortcut} placement={placement} />
    </ComponentPlayground>
  );
}

interface DemoProject {
  nameEn: string;
  nameHi: string;
  ownerEn: string;
  ownerHi: string;
  budget: number;
  statusEn: string;
  statusHi: string;
}

const demoProjects: DemoProject[] = [
  { nameEn: "Docs refresh", nameHi: "दस्तावेज़ अद्यतन", ownerEn: "Maya", ownerHi: "माया", budget: 185000, statusEn: "In review", statusHi: "समीक्षाधीन" },
  { nameEn: "Token package", nameHi: "टोकन पैकेज", ownerEn: "Arjun", ownerHi: "अर्जुन", budget: 240000, statusEn: "Active", statusHi: "सक्रिय" },
  { nameEn: "Icon catalog", nameHi: "आइकन सूची", ownerEn: "Sam", ownerHi: "सैम", budget: 95000, statusEn: "Ready", statusHi: "तैयार" },
  { nameEn: "Portal rollout", nameHi: "पोर्टल परिनियोजन", ownerEn: "Riya", ownerHi: "रिया", budget: 310000, statusEn: "Active", statusHi: "सक्रिय" },
];

function DataTablePreviewInner({
  rowCount,
  searchable,
  loading,
  interactiveRows,
}: {
  rowCount: number;
  searchable: boolean;
  loading: boolean;
  interactiveRows: boolean;
}) {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");
  const [selectedRow, setSelectedRow] = useState<string | null>(null);

  const columns: DataTableColumn<DemoProject>[] = [
    {
      id: "name",
      header: isHi ? "परियोजना" : "Project",
      rowHeader: true,
      cell: (project) => (isHi ? project.nameHi : project.nameEn),
      sortValue: (project) => (isHi ? project.nameHi : project.nameEn),
    },
    {
      id: "owner",
      header: isHi ? "प्रमुख" : "Owner",
      cell: (project) => (isHi ? project.ownerHi : project.ownerEn),
      sortValue: (project) => (isHi ? project.ownerHi : project.ownerEn),
    },
    {
      id: "budget",
      header: isHi ? "अनुदान" : "Grant (INR)",
      numeric: true,
      cell: (project) => `₹${project.budget.toLocaleString("en-IN")}`,
      sortValue: (project) => project.budget,
    },
    {
      id: "status",
      header: isHi ? "स्थिति" : "Status",
      cell: (project) => (isHi ? project.statusHi : project.statusEn),
      sortValue: (project) => (isHi ? project.statusHi : project.statusEn),
    },
  ];

  return (
    <div style={{ display: "grid", gap: "8px", width: "100%" }}>
      <DataTable
        caption={isHi ? "सक्रिय परियोजनाएँ" : "Projects"}
        data={demoProjects.slice(0, rowCount)}
        getRowId={(project) => project.nameEn}
        columns={columns}
        searchable={searchable}
        loading={loading}
        onRowClick={
          interactiveRows
            ? (project) => setSelectedRow(isHi ? project.nameHi : project.nameEn)
            : undefined
        }
      />
      {interactiveRows && selectedRow && (
        <span className="component-playground__control-note" role="status">
          {isHi ? `चयनित पंक्ति: ${selectedRow}` : `Selected row: ${selectedRow}`}
        </span>
      )}
    </div>
  );
}

export function DataTablePlayground() {
  const [rowCount, setRowCount] = useState("4");
  const [searchable, setSearchable] = useState(true);
  const [loading, setLoading] = useState(false);
  const [interactiveRows, setInteractiveRows] = useState(false);

  const code = ({ lang }: { lang: PreviewLang }) => {
    const hi = lang === "hi";
    return `import { DataTable } from "@hobiui/react";

<DataTable
  caption="${hi ? "सक्रिय परियोजनाएँ" : "Projects"}"
  data={projects.slice(0, ${rowCount})}
  getRowId={(row) => row.name}${searchable ? "\n  searchable" : ""}${loading ? "\n  loading" : ""}${interactiveRows ? "\n  onRowClick={(row) => select(row)}" : ""}
  columns={columns}
/>`;
  };

  return (
    <ComponentPlayground
      title="Data table"
      registryComponent="data-table"
      description="1px hairline grid with sortable columns, numeric tabular-nums alignment, loading state, and live filtering."
      code={code}
      controls={(
        <>
          <SelectControl label="Rows" value={rowCount} options={["2", "4"]} onChange={setRowCount} />
          <ToggleControl label="Searchable toolbar" checked={searchable} onChange={setSearchable} />
          <ToggleControl label="Loading state" checked={loading} onChange={setLoading} />
          <ToggleControl label="Interactive rows" checked={interactiveRows} onChange={setInteractiveRows} />
        </>
      )}
    >
      <DataTablePreviewInner
        rowCount={Number(rowCount)}
        searchable={searchable}
        loading={loading}
        interactiveRows={interactiveRows}
      />
    </ComponentPlayground>
  );
}

export default ComponentPlayground;
