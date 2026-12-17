import { useEffect, useRef, useState, type ReactNode } from "react";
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
  type HobiDensityMode,
  type HobiRadiusMode,
  type IndianInputFormat,
  useHobiLocale,
} from "@hobiui/react";
import CodeBlock from "../code-block/CodeBlock";
import "./ComponentPlayground.css";

type PreviewTheme = "light" | "dark";
type PreviewLang = "en" | "hi";

interface ComponentPlaygroundProps {
  title: string;
  description: string;
  controls: ReactNode;
  code: string | ((ctx: { lang: PreviewLang }) => string);
  tokenSummary?: string[];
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
  tokenSummary,
  children,
}: ComponentPlaygroundProps) {
  const { locale } = useHobiLocale();
  const outerLang: PreviewLang = locale.startsWith("hi") ? "hi" : "en";

  const [previewTheme, setPreviewTheme] = useState<PreviewTheme>(getInitialPreviewTheme);
  const [previewRadius, setPreviewRadius] = useState<HobiRadiusMode>("precision");
  const [previewDensity, setPreviewDensity] = useState<HobiDensityMode>("comfortable");
  const [previewLang, setPreviewLang] = useState<PreviewLang>(outerLang);
  const [inspectorTab, setInspectorTab] = useState<"code" | "tokens">("code");
  const toolbarRef = useRef<HTMLDivElement | null>(null);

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
    <section className="component-playground" aria-label={`${title} playground`}>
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
          </div>
        </div>
        <CodeBlock
          code={inspectorTab === "tokens" ? tokenCode : resolvedCode}
          label={inspectorTab === "tokens" ? "Copy active CSS tokens" : "Copy React example"}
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

function DialogPreviewInner({ showDescription }: { showDescription: boolean }) {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>{isHi ? "डायलॉग खोलें" : "Open dialog"}</Button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={isHi ? "परिवर्तन की समीक्षा करें" : "Review changes"}
        description={showDescription ? (isHi ? "आगे बढ़ने से पहले विवरण जांच लें।" : "Check the details before continuing.") : undefined}
        footer={<Button variant="hairline" onClick={() => setOpen(false)}>{isHi ? "बंद करें" : "Close"}</Button>}
      >
        {isHi ? "सहेजने के बाद आपकी पोर्टल सेटिंग्स तुरंत लागू हो जाएंगी।" : "Changes to your settings will be applied after you save."}
      </Dialog>
    </>
  );
}

export function DialogPlayground() {
  const [showDescription, setShowDescription] = useState(true);
  const code = `import { useState } from "react";\nimport { Button, Dialog } from "@hobiui/react";\n\nfunction DialogExample() {\n  const [open, setOpen] = useState(false);\n\n  return (\n    <>\n      <Button onClick={() => setOpen(true)}>Open dialog</Button>\n      <Dialog\n        open={open}\n        onOpenChange={setOpen}\n        title="Review changes"${showDescription ? '\n        description="Check the details before continuing."' : ""}\n        footer={<Button variant="hairline" onClick={() => setOpen(false)}>Close</Button>}\n      >\n        Changes to your settings will be applied after you save.\n      </Dialog>\n    </>\n  );\n}`;

  return (
    <ComponentPlayground
      title="Dialog"
      description="Native top-layer modal with ESC keycap trigger, backdrop pointer guard, and scroll containment."
      code={code}
      controls={<ToggleControl label="Show description" checked={showDescription} onChange={setShowDescription} />}
    >
      <DialogPreviewInner showDescription={showDescription} />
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
