import { useState } from "react";
import { CitizenServicesIcon, RupeeIcon } from "@hobiui/icons";
import {
  Accordion,
  Alert,
  Badge,
  Breadcrumb,
  Button,
  Card,
  DotGridMark,
  FileUpload,
  FormField,
  HobiBanner,
  Input,
  Link,
  PageContainer,
  PageHeader,
  Pagination,
  PixelDivider,
  ProgressBar,
  SideNav,
  SiteFooter,
  SiteHeader,
  Skeleton,
  Spinner,
  Steps,
  SummaryList,
  Textarea,
  ToastRegion,
  type AlertVariant,
  type CardMediaAspect,
  type CardOrientation,
  type CardVariant,
  type SpinnerSize,
  type TextareaSize,
  type ToastItem,
  type ToastVariant,
  useHobiLocale,
} from "@hobiui/react";
import ComponentPlayground from "./ComponentPlayground";

function AlertPreviewInner({
  variant,
  showTitle,
  dismissible,
  dismissed,
  onDismiss,
  onReset,
}: {
  variant: AlertVariant;
  showTitle: boolean;
  dismissible: boolean;
  dismissed: boolean;
  onDismiss: () => void;
  onReset: () => void;
}) {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  if (dismissed) {
    return (
      <Button variant="hairline" size="sm" onClick={onReset}>
        {isHi ? "सूचना फिर दिखाएं" : "Show alert again"}
      </Button>
    );
  }

  return (
    <Alert
      variant={variant}
      title={showTitle ? (isHi ? "सेवा सूचना" : "Service notice") : undefined}
      dismissible={dismissible}
      onDismiss={onDismiss}
    >
      {isHi ? "आवेदन जमा करने की अंतिम तिथि 30 नवंबर है।" : "Applications remain open until 30 November."}
    </Alert>
  );
}

export function AlertPlayground() {
  const [variant, setVariant] = useState<AlertVariant>("info");
  const [showTitle, setShowTitle] = useState(true);
  const [dismissible, setDismissible] = useState(true);
  const [dismissed, setDismissed] = useState(false);
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  const code = ({ lang }: { lang: "en" | "hi" }) => {
    const hi = lang === "hi";
    return `import { Alert } from "@hobiui/react";

<Alert
  variant="${variant}"${showTitle ? `\n  title="${hi ? "सेवा सूचना" : "Service notice"}"` : ""}${dismissible ? "\n  dismissible\n  onDismiss={() => setOpen(false)}" : ""}
>
  ${hi ? "आवेदन जमा करने की अंतिम तिथि 30 नवंबर है।" : "Applications remain open until 30 November."}
</Alert>`;
  };

  return (
    <ComponentPlayground
      title={isHi ? "Alert उदाहरण" : "Alert"}
      description={isHi ? "स्थिति के अनुसार प्रकार, शीर्षक और बंद करने योग्य विकल्प बदलें।" : "Switch semantic notice variants, optional title, and dismissible state."}
      code={code}
      controls={(
        <>
          <label className="component-playground__field">
            <span>{isHi ? "प्रकार" : "Variant"}</span>
            <select value={variant} onChange={(e) => setVariant(e.currentTarget.value as AlertVariant)}>
              <option value="info">info</option>
              <option value="success">success</option>
              <option value="warning">warning</option>
              <option value="error">error</option>
            </select>
          </label>
          <label className="component-playground__toggle">
            <input type="checkbox" checked={showTitle} onChange={(e) => setShowTitle(e.currentTarget.checked)} />
            <span>{isHi ? "शीर्षक दिखाएं" : "Show title"}</span>
          </label>
          <label className="component-playground__toggle">
            <input
              type="checkbox"
              checked={dismissible}
              onChange={(e) => {
                setDismissible(e.currentTarget.checked);
                setDismissed(false);
              }}
            />
            <span>{isHi ? "बंद करने योग्य" : "Dismissible"}</span>
          </label>
        </>
      )}
    >
      <AlertPreviewInner
        variant={variant}
        showTitle={showTitle}
        dismissible={dismissible}
        dismissed={dismissed}
        onDismiss={() => setDismissed(true)}
        onReset={() => setDismissed(false)}
      />
    </ComponentPlayground>
  );
}

type FormFieldPreviewState = "interactive" | "error" | "valid" | "disabled" | "readonly";

function FormFieldPreviewInner({
  mode,
  size,
  autoResize,
  tabularNums,
  requiredPin,
  reserveSpace,
  pin,
  address,
  onPinChange,
  onAddressChange,
}: {
  mode: FormFieldPreviewState;
  size: TextareaSize;
  autoResize: boolean;
  tabularNums: boolean;
  requiredPin: boolean;
  reserveSpace: boolean;
  pin: string;
  address: string;
  onPinChange: (value: string) => void;
  onAddressChange: (value: string) => void;
}) {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");
  const [pinTouched, setPinTouched] = useState(false);

  const interactiveError =
    pin.length > 0 && !/^[1-9][0-9]{5}$/.test(pin)
      ? isHi
        ? "कृपया 6 अंकों का मान्य पिन कोड लिखें।"
        : "Enter a valid 6-digit PIN code."
      : requiredPin && pinTouched && pin.length === 0
        ? isHi
          ? "पिन कोड आवश्यक है।"
          : "PIN code is required."
        : undefined;

  const pinError =
    mode === "error"
      ? isHi
        ? "कृपया 6 अंकों का मान्य पिन कोड लिखें।"
        : "Enter a valid 6-digit PIN code."
      : mode === "interactive"
        ? interactiveError
        : undefined;

  const pinValidMessage =
    mode === "valid" || (mode === "interactive" && /^[1-9][0-9]{5}$/.test(pin))
      ? isHi
        ? "मान्य पिन कोड"
        : "Valid PIN code"
      : undefined;

  const addressError =
    mode === "error"
      ? isHi
        ? "पता खाली नहीं छोड़ा जा सकता।"
        : "Street address cannot be blank."
      : undefined;

  const isDisabled = mode === "disabled";
  const isReadOnly = mode === "readonly";
  const displayedPin = (mode === "valid" || isReadOnly) && !pin ? "110001" : pin;

  return (
    <div style={{ display: "grid", gap: "16px", width: "100%" }}>
      <FormField
        key={`${mode}-${requiredPin}`}
        label={isHi ? "पिन कोड" : "PIN Code"}
        hint={isHi ? "6 अंकों का भारतीय डाक कोड" : "6-digit Indian postal code"}
        error={pinError}
        validMessage={pinValidMessage}
        required={requiredPin}
        optional={!requiredPin}
        reserveStatusSpace={reserveSpace}
      >
        <Input
          startAddon="IN"
          indianFormat="pin"
          size={size}
          disabled={isDisabled}
          readOnly={isReadOnly}
          value={displayedPin}
          onChange={(e) => onPinChange(e.currentTarget.value)}
          onBlur={() => setPinTouched(true)}
          placeholder="110001"
        />
      </FormField>
      <FormField
        key={`addr-${mode}`}
        label={isHi ? "पूरा पता" : "Street address"}
        error={addressError}
        optional
        reserveStatusSpace={reserveSpace}
      >
        <Textarea
          size={size}
          autoResize={autoResize}
          tabularNums={tabularNums}
          disabled={isDisabled}
          readOnly={isReadOnly}
          value={isReadOnly && !address ? (isHi ? "12 जनपथ रोड, नई दिल्ली" : "12 Janpath Road, New Delhi") : address}
          onChange={(e) => onAddressChange(e.currentTarget.value)}
          placeholder={isHi ? "मकान संख्या, गली, शहर" : "House no., street, locality"}
        />
      </FormField>
    </div>
  );
}

export function FormFieldPlayground() {
  const [pin, setPin] = useState("");
  const [address, setAddress] = useState("");
  const [mode, setMode] = useState<FormFieldPreviewState>("interactive");
  const [size, setSize] = useState<TextareaSize>("md");
  const [autoResize, setAutoResize] = useState(false);
  const [tabularNums, setTabularNums] = useState(false);
  const [requiredPin, setRequiredPin] = useState(true);
  const [reserveSpace, setReserveSpace] = useState(true);
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  const code = `import { FormField, Input, Textarea } from "@hobiui/react";

<FormField
  label="PIN Code"
  hint="6-digit Indian postal code"${mode === "error" ? '\n  error="Enter a valid 6-digit PIN code."' : ""}${mode === "valid" ? '\n  validMessage="Valid PIN code"' : ""}${requiredPin ? "\n  required" : "\n  optional"}${!reserveSpace ? "\n  reserveStatusSpace={false}" : ""}
>
  <Input startAddon="IN" indianFormat="pin"${size !== "md" ? ` size="${size}"` : ""}${mode === "disabled" ? " disabled" : ""}${mode === "readonly" ? " readOnly" : ""} placeholder="110001" />
</FormField>

<FormField label="Street address" optional${mode === "error" ? ' error="Street address cannot be blank."' : ""}${!reserveSpace ? " reserveStatusSpace={false}" : ""}>
  <Textarea${size !== "md" ? ` size="${size}"` : ""}${autoResize ? " autoResize" : ""}${tabularNums ? " tabularNums" : ""}${mode === "disabled" ? " disabled" : ""}${mode === "readonly" ? " readOnly" : ""} placeholder="House no., street, locality" />
</FormField>`;

  return (
    <ComponentPlayground
      title={isHi ? "FormField व Textarea" : "FormField & Textarea"}
      description={isHi ? "गलत या मान्य पिन कोड लिखें, या स्थिति व आकार बदलकर देखें।" : "Type a PIN or switch validation state, size, and textarea auto-resize."}
      code={code}
      controls={(
        <>
          <label className="component-playground__field">
            <span>{isHi ? "स्थिति" : "State"}</span>
            <select value={mode} onChange={(e) => setMode(e.currentTarget.value as FormFieldPreviewState)}>
              <option value="interactive">{isHi ? "इंटरैक्टिव" : "Interactive"}</option>
              <option value="error">{isHi ? "त्रुटि (Error)" : "Error"}</option>
              <option value="valid">{isHi ? "मान्य (Valid)" : "Valid"}</option>
              <option value="disabled">{isHi ? "अक्षम (Disabled)" : "Disabled"}</option>
              <option value="readonly">{isHi ? "केवल पढ़ने योग्य" : "Read-only"}</option>
            </select>
          </label>
          <label className="component-playground__field">
            <span>{isHi ? "आकार" : "Size"}</span>
            <select value={size} onChange={(e) => setSize(e.currentTarget.value as TextareaSize)}>
              <option value="sm">sm</option>
              <option value="md">md</option>
              <option value="lg">lg</option>
            </select>
          </label>
          <label className="component-playground__toggle">
            <input type="checkbox" checked={requiredPin} onChange={(e) => setRequiredPin(e.currentTarget.checked)} />
            <span>{isHi ? "आवश्यक चिह्न (*)" : "Required"}</span>
          </label>
          <label className="component-playground__toggle">
            <input type="checkbox" checked={autoResize} onChange={(e) => setAutoResize(e.currentTarget.checked)} />
            <span>{isHi ? "ऑटो-रीसाइज़" : "Auto-resize"}</span>
          </label>
          <label className="component-playground__toggle">
            <input type="checkbox" checked={tabularNums} onChange={(e) => setTabularNums(e.currentTarget.checked)} />
            <span>{isHi ? "मोनोस्पेस (Tabular)" : "Tabular"}</span>
          </label>
          <label className="component-playground__toggle">
            <input type="checkbox" checked={reserveSpace} onChange={(e) => setReserveSpace(e.currentTarget.checked)} />
            <span>{isHi ? "स्थिति स्थान आरक्षित" : "Reserve slot"}</span>
          </label>
        </>
      )}
    >
      <FormFieldPreviewInner
        mode={mode}
        size={size}
        autoResize={autoResize}
        tabularNums={tabularNums}
        requiredPin={requiredPin}
        reserveSpace={reserveSpace}
        pin={pin}
        address={address}
        onPinChange={setPin}
        onAddressChange={setAddress}
      />
    </ComponentPlayground>
  );
}

function AccordionPreviewInner({
  exclusive,
  firstOpen,
}: {
  exclusive: boolean;
  firstOpen: boolean;
}) {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  return (
    <div style={{ width: "100%" }}>
      <Accordion
        key={`${exclusive}-${firstOpen}`}
        exclusive={exclusive}
        items={[
          {
            title: isHi ? "पात्रता क्या है?" : "Who is eligible?",
            content: isHi ? "सभी भारतीय निवासी ऑनलाइन आवेदन कर सकते हैं।" : "All Indian residents can apply online.",
            defaultOpen: firstOpen,
          },
          {
            title: isHi ? "प्रक्रिया में कितना समय लगता है?" : "How long does processing take?",
            content: isHi ? "सामान्यतः 7 कार्य दिवस।" : "Typically 7 working days.",
          },
        ]}
      />
    </div>
  );
}

export function AccordionPlayground() {
  const [exclusive, setExclusive] = useState(true);
  const [firstOpen, setFirstOpen] = useState(true);
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  const code = ({ lang }: { lang: "en" | "hi" }) => {
    const hi = lang === "hi";
    return `import { Accordion } from "@hobiui/react";

<Accordion${exclusive ? "\n  exclusive" : ""}
  items={[
    {
      title: "${hi ? "पात्रता क्या है?" : "Who is eligible?"}",
      content: "${hi ? "सभी भारतीय निवासी ऑनलाइन आवेदन कर सकते हैं।" : "All Indian residents can apply online."}",${firstOpen ? "\n      defaultOpen: true," : ""}
    },
    {
      title: "${hi ? "प्रक्रिया में कितना समय लगता है?" : "How long does processing take?"}",
      content: "${hi ? "सामान्यतः 7 कार्य दिवस।" : "Typically 7 working days."}",
    },
  ]}
/>`;
  };

  return (
    <ComponentPlayground
      title="Accordion"
      description={isHi ? "नेटिव details/summary आधारित अनुभाग।" : "Native details/summary disclosure group with smooth panel transitions."}
      code={code}
      controls={(
        <>
          <label className="component-playground__toggle">
            <input type="checkbox" checked={exclusive} onChange={(e) => setExclusive(e.currentTarget.checked)} />
            <span>{isHi ? "एक समय में एक खुला (Exclusive)" : "Exclusive"}</span>
          </label>
          <label className="component-playground__toggle">
            <input type="checkbox" checked={firstOpen} onChange={(e) => setFirstOpen(e.currentTarget.checked)} />
            <span>{isHi ? "पहला अनुभाग खुला" : "First item open"}</span>
          </label>
        </>
      )}
    >
      <AccordionPreviewInner exclusive={exclusive} firstOpen={firstOpen} />
    </ComponentPlayground>
  );
}

function CardMediaArtwork() {
  return (
    <svg
      viewBox="0 0 320 200"
      role="img"
      aria-label="Hobiqora institutional emblem artwork"
      style={{ background: "var(--hobiui-color-surface-recessed)", color: "var(--hobiui-color-text-primary)" }}
    >
      <defs>
        <pattern id="hobiui-card-dot-grid" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.1" fill="currentColor" opacity="0.18" />
        </pattern>
      </defs>
      <rect width="320" height="200" fill="url(#hobiui-card-dot-grid)" />
      <rect x="44" y="34" width="232" height="132" fill="none" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.5" />
      <path d="M96 154V92c0-35 28-62 64-62s64 27 64 62v62" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <line x1="80" y1="154" x2="240" y2="154" stroke="currentColor" strokeWidth="2.5" />
      <circle cx="160" cy="64" r="8" fill="var(--hobiui-color-accent)" />
      <circle cx="196" cy="98" r="4" fill="var(--hobiui-color-led-success)" />
    </svg>
  );
}

function CardBadgePreviewInner({
  variant,
  orientation,
  mediaMode,
  showBadges,
  showDescription,
  showFooter,
  interactive,
}: {
  variant: CardVariant;
  orientation: CardOrientation;
  mediaMode: "none" | Exclude<CardMediaAspect, "auto">;
  showBadges: boolean;
  showDescription: boolean;
  showFooter: boolean;
  interactive: boolean;
}) {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  return (
    <div style={orientation === "vertical" && mediaMode === "portrait" ? { width: "100%", maxWidth: "360px" } : { width: "100%" }}>
      <Card
        variant={variant}
        orientation={orientation}
        mediaAspect={mediaMode === "none" ? "auto" : mediaMode}
        interactive={interactive}
        media={mediaMode !== "none" ? <CardMediaArtwork /> : undefined}
        title={isHi ? "डिजिटल प्रमाणपत्र" : "Digital Certificate"}
        description={showDescription ? (isHi ? "तत्काल सत्यापन सेवा" : "Instant verification service") : undefined}
        header={
          showBadges ? (
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <Badge variant="civic" dot>
                <CitizenServicesIcon size={13} aria-hidden="true" />
                {isHi ? "सत्यापित" : "Verified"}
              </Badge>
              <Badge variant="accent">
                <RupeeIcon size={13} aria-hidden="true" />
                {isHi ? "निःशुल्क" : "Free"}
              </Badge>
              <Badge variant="neutral" mono>
                DOC-v1
              </Badge>
            </div>
          ) : undefined
        }
        footer={
          showFooter ? (
            <>
              <Button variant="signal" size="sm">
                {isHi ? "आवेदन करें" : "Apply now"}
              </Button>
              <Button variant="hairline" size="sm">
                {isHi ? "विवरण" : "Details"}
              </Button>
            </>
          ) : undefined
        }
      >
        {isHi ? "अपने प्रमाणपत्र सुरक्षित रूप से डाउनलोड करें।" : "Download digitally signed citizen records."}
      </Card>
    </div>
  );
}

export function CardBadgePlayground() {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");
  const [variant, setVariant] = useState<CardVariant>("default");
  const [orientation, setOrientation] = useState<CardOrientation>("vertical");
  const [mediaMode, setMediaMode] = useState<"none" | Exclude<CardMediaAspect, "auto">>("landscape");
  const [showBadges, setShowBadges] = useState(true);
  const [showDescription, setShowDescription] = useState(true);
  const [showFooter, setShowFooter] = useState(true);
  const [interactive, setInteractive] = useState(true);

  const code = ({ lang }: { lang: "en" | "hi" }) => {
    const hi = lang === "hi";
    const imports = [showBadges ? "Badge" : "", showFooter ? "Button" : "", "Card"].filter(Boolean).join(", ");
    const props = [
      variant !== "default" ? `  variant="${variant}"` : "",
      orientation !== "vertical" ? `  orientation="${orientation}"` : "",
      mediaMode !== "none" && mediaMode !== "landscape" ? `  mediaAspect="${mediaMode}"` : mediaMode === "landscape" ? `  mediaAspect="landscape"` : "",
      interactive ? "  interactive" : "",
      mediaMode !== "none" ? `  media={<img src="/certificate-banner.svg" alt="${hi ? "सेवा चित्र" : "Service preview"}" />}` : "",
      `  title="${hi ? "डिजिटल प्रमाणपत्र" : "Digital Certificate"}"`,
      showDescription ? `  description="${hi ? "तत्काल सत्यापन सेवा" : "Instant verification service"}"` : "",
      showBadges ? `  header={<Badge variant="civic" dot>${hi ? "सत्यापित" : "Verified"}</Badge>}` : "",
      showFooter ? `  footer={<Button size="sm">${hi ? "आवेदन करें" : "Apply now"}</Button>}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    return `import { ${imports} } from "@hobiui/react";

<Card
${props}
>
  ${hi ? "अपने प्रमाणपत्र सुरक्षित रूप से डाउनलोड करें।" : "Download digitally signed citizen records."}
</Card>`;
  };

  return (
    <ComponentPlayground
      title={isHi ? "Card व Badge" : "Card & Badge"}
      description={
        isHi
          ? "वर्टिकल या हॉरिज़ॉन्टल लेआउट, मीडिया अनुपात, वैकल्पिक विवरण और एक्शन बटन संयोजित करें।"
          : "Compose vertical or horizontal frames with optional media ratios, badges, descriptions, and footer actions."
      }
      code={code}
      controls={(
        <>
          <label className="component-playground__field">
            <span>{isHi ? "वेरिएंट" : "Variant"}</span>
            <select value={variant} onChange={(e) => setVariant(e.currentTarget.value as CardVariant)}>
              <option value="default">default</option>
              <option value="subtle">subtle</option>
              <option value="elevated">elevated</option>
              <option value="hairline">hairline</option>
            </select>
          </label>
          <label className="component-playground__field">
            <span>{isHi ? "अभिविन्यास" : "Orientation"}</span>
            <select value={orientation} onChange={(e) => setOrientation(e.currentTarget.value as CardOrientation)}>
              <option value="vertical">{isHi ? "vertical (पोर्ट्रेट)" : "vertical"}</option>
              <option value="horizontal">{isHi ? "horizontal (लैंडस्केप)" : "horizontal"}</option>
            </select>
          </label>
          <label className="component-playground__field">
            <span>{isHi ? "मीडिया अनुपात" : "Media"}</span>
            <select
              value={mediaMode}
              onChange={(e) => setMediaMode(e.currentTarget.value as "none" | Exclude<CardMediaAspect, "auto">)}
            >
              <option value="landscape">{isHi ? "landscape (16:9)" : "landscape (16:9)"}</option>
              <option value="portrait">{isHi ? "portrait (4:5)" : "portrait (4:5)"}</option>
              <option value="square">{isHi ? "square (1:1)" : "square (1:1)"}</option>
              <option value="none">{isHi ? "कोई मीडिया नहीं (none)" : "none (text only)"}</option>
            </select>
          </label>
          <label className="component-playground__toggle">
            <input type="checkbox" checked={showBadges} onChange={(e) => setShowBadges(e.currentTarget.checked)} />
            <span>{isHi ? "हेडर बैज दिखाएं" : "Show header badges"}</span>
          </label>
          <label className="component-playground__toggle">
            <input type="checkbox" checked={showDescription} onChange={(e) => setShowDescription(e.currentTarget.checked)} />
            <span>{isHi ? "विवरण दिखाएं" : "Show description"}</span>
          </label>
          <label className="component-playground__toggle">
            <input type="checkbox" checked={showFooter} onChange={(e) => setShowFooter(e.currentTarget.checked)} />
            <span>{isHi ? "एक्शन बटन दिखाएं" : "Show action buttons"}</span>
          </label>
          <label className="component-playground__toggle">
            <input type="checkbox" checked={interactive} onChange={(e) => setInteractive(e.currentTarget.checked)} />
            <span>{isHi ? "इंटरैक्टिव होवर" : "Interactive hover"}</span>
          </label>
        </>
      )}
    >
      <CardBadgePreviewInner
        variant={variant}
        orientation={orientation}
        mediaMode={mediaMode}
        showBadges={showBadges}
        showDescription={showDescription}
        showFooter={showFooter}
        interactive={interactive}
      />
    </ComponentPlayground>
  );
}

function BreadcrumbPreviewInner({
  depth,
  onSelectDepth,
}: {
  depth: number;
  onSelectDepth: (nextDepth: number) => void;
}) {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  const allItems = [
    { label: isHi ? "मुख्य पृष्ठ" : "Home", href: "#home" },
    { label: isHi ? "नागरिक सेवाएं" : "Citizen Services", href: "#services" },
    { label: isHi ? "प्रमाणपत्र" : "Certificates", href: "#certificates" },
    { label: isHi ? "निवास प्रमाण" : "Domicile Record", href: "#domicile" },
  ];
  const visibleItems = allItems.slice(0, depth);

  return (
    <div style={{ width: "100%" }}>
      <Breadcrumb
        items={visibleItems.map((item, idx) => ({
          ...item,
          onClick: () => {
            if (idx < visibleItems.length - 1) onSelectDepth(idx + 1);
          },
        }))}
      />
    </div>
  );
}

export function BreadcrumbPlayground() {
  const [depth, setDepth] = useState("3");
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  const code = ({ lang }: { lang: "en" | "hi" }) => {
    const hi = lang === "hi";
    const items = [
      { label: hi ? "मुख्य पृष्ठ" : "Home", href: "#home" },
      { label: hi ? "नागरिक सेवाएं" : "Citizen Services", href: "#services" },
      { label: hi ? "प्रमाणपत्र" : "Certificates", href: "#certificates" },
      { label: hi ? "निवास प्रमाण" : "Domicile Record", href: "#domicile" },
    ].slice(0, Number(depth));

    return `import { Breadcrumb } from "@hobiui/react";

<Breadcrumb
  items={[
${items.map((item) => `    { label: "${item.label}", href: "${item.href}" },`).join("\n")}
  ]}
/>`;
  };

  return (
    <ComponentPlayground
      title="Breadcrumb"
      description={isHi ? "पदानुक्रम स्तर बदलें या किसी पूर्वज लिंक पर क्लिक करें।" : "Adjust trail depth or click an ancestor link."}
      code={code}
      controls={(
        <label className="component-playground__field">
          <span>{isHi ? "स्तर (Items)" : "Levels"}</span>
          <select value={depth} onChange={(e) => setDepth(e.currentTarget.value)}>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
          </select>
        </label>
      )}
    >
      <BreadcrumbPreviewInner
        depth={Number(depth)}
        onSelectDepth={(nextDepth) => setDepth(String(Math.max(2, nextDepth)))}
      />
    </ComponentPlayground>
  );
}

function PaginationPreviewInner({
  currentPage,
  totalPages,
  siblingCount,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  siblingCount: number;
  onPageChange: (nextPage: number) => void;
}) {
  return (
    <Pagination
      currentPage={currentPage}
      totalPages={totalPages}
      siblingCount={siblingCount}
      onPageChange={onPageChange}
    />
  );
}

export function PaginationPlayground() {
  const [page, setPage] = useState(3);
  const [totalPages, setTotalPages] = useState("12");
  const [siblingCount, setSiblingCount] = useState("1");
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");
  const total = Number(totalPages);
  const siblings = Number(siblingCount);
  const clampedPage = Math.min(page, total);

  const code = `import { Pagination } from "@hobiui/react";

<Pagination
  currentPage={${clampedPage}}
  totalPages={${total}}
  siblingCount={${siblings}}
  onPageChange={setPage}
/>`;

  return (
    <ComponentPlayground
      title="Pagination"
      description={isHi ? "पृष्ठ बदलें और कुल पृष्ठ या एलिप्सिस समायोजित करें।" : "Navigate pages and adjust totalPages or siblingCount."}
      code={code}
      controls={(
        <>
          <label className="component-playground__field">
            <span>{isHi ? "कुल पृष्ठ" : "Total pages"}</span>
            <select value={totalPages} onChange={(e) => { setTotalPages(e.currentTarget.value); setPage(1); }}>
              <option value="5">5</option>
              <option value="12">12</option>
              <option value="24">24</option>
            </select>
          </label>
          <label className="component-playground__field">
            <span>{isHi ? "निकटवर्ती पृष्ठ" : "Sibling count"}</span>
            <select value={siblingCount} onChange={(e) => setSiblingCount(e.currentTarget.value)}>
              <option value="0">0</option>
              <option value="1">1</option>
              <option value="2">2</option>
            </select>
          </label>
        </>
      )}
    >
      <PaginationPreviewInner
        currentPage={clampedPage}
        totalPages={total}
        siblingCount={siblings}
        onPageChange={setPage}
      />
    </ComponentPlayground>
  );
}

function StepsPreviewInner({
  currentStep,
  orientation,
  allowStepBack,
  onStepSelect,
}: {
  currentStep: number;
  orientation: "horizontal" | "vertical";
  allowStepBack: boolean;
  onStepSelect: (step: number) => void;
}) {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  return (
    <div style={{ width: "100%" }}>
      <Steps
        currentStep={currentStep}
        orientation={orientation}
        onStepSelect={allowStepBack ? onStepSelect : undefined}
        steps={[
          { title: isHi ? "विवरण" : "Details", description: isHi ? "नाम व मोबाइल" : "Name & mobile" },
          { title: isHi ? "दस्तावेज़" : "Documents", description: isHi ? "प्रमाण अपलोड" : "Upload proof" },
          { title: isHi ? "पुष्टि" : "Submit", description: isHi ? "अंतिम समीक्षा" : "Final review" },
        ]}
      />
    </div>
  );
}

export function StepsPlayground() {
  const [currentStep, setCurrentStep] = useState(1);
  const [orientation, setOrientation] = useState<"horizontal" | "vertical">("horizontal");
  const [allowStepBack, setAllowStepBack] = useState(true);
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  const code = ({ lang }: { lang: "en" | "hi" }) => {
    const hi = lang === "hi";
    return `import { Steps } from "@hobiui/react";

<Steps
  currentStep={${currentStep}}
  orientation="${orientation}"${allowStepBack ? "\n  onStepSelect={setCurrentStep}" : ""}
  steps={[
    { title: "${hi ? "विवरण" : "Details"}", description: "${hi ? "नाम व मोबाइल" : "Name & mobile"}" },
    { title: "${hi ? "दस्तावेज़" : "Documents"}", description: "${hi ? "प्रमाण अपलोड" : "Upload proof"}" },
    { title: "${hi ? "पुष्टि" : "Submit"}", description: "${hi ? "अंतिम समीक्षा" : "Final review"}" },
  ]}
/>`;
  };

  return (
    <ComponentPlayground
      title="Steps"
      description={isHi ? "दिशा बदलें या पूर्ण किए गए चरण पर क्लिक करें।" : "Switch orientation, active step, or click back onto a completed step."}
      code={code}
      controls={(
        <>
          <label className="component-playground__field">
            <span>{isHi ? "दिशा" : "Orientation"}</span>
            <select value={orientation} onChange={(e) => setOrientation(e.currentTarget.value as "horizontal" | "vertical")}>
              <option value="horizontal">horizontal</option>
              <option value="vertical">vertical</option>
            </select>
          </label>
          <label className="component-playground__field">
            <span>{isHi ? "सक्रिय चरण" : "Current step"}</span>
            <select value={String(currentStep)} onChange={(e) => setCurrentStep(Number(e.currentTarget.value))}>
              <option value="0">Step 1</option>
              <option value="1">Step 2</option>
              <option value="2">Step 3</option>
            </select>
          </label>
          <label className="component-playground__toggle">
            <input type="checkbox" checked={allowStepBack} onChange={(e) => setAllowStepBack(e.currentTarget.checked)} />
            <span>{isHi ? "चरण वापसी सक्षम" : "Clickable completed steps"}</span>
          </label>
        </>
      )}
    >
      <StepsPreviewInner
        currentStep={currentStep}
        orientation={orientation}
        allowStepBack={allowStepBack}
        onStepSelect={setCurrentStep}
      />
    </ComponentPlayground>
  );
}

function SummaryListPreviewInner({
  variant,
  monoPin,
  showActions,
}: {
  variant: "hairline" | "bordered";
  monoPin: boolean;
  showActions: boolean;
}) {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");
  const [altApplicant, setAltApplicant] = useState(false);
  const [altState, setAltState] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const applicantName = altApplicant
    ? (isHi ? "मीरा नायर" : "Meera Nair")
    : (isHi ? "आरव शर्मा" : "Aarav Sharma");
  const stateName = altState
    ? (isHi ? "महाराष्ट्र" : "Maharashtra")
    : (isHi ? "उत्तर प्रदेश" : "Uttar Pradesh");

  return (
    <div style={{ display: "grid", gap: "10px", width: "100%" }}>
      <SummaryList
        variant={variant}
        rows={[
          {
            label: isHi ? "आवेदक" : "Applicant",
            value: applicantName,
            onAction: showActions
              ? () => {
                  setAltApplicant((prev) => !prev);
                  setLastUpdated(isHi ? "आवेदक अपडेट किया गया" : "Updated Applicant");
                }
              : undefined,
          },
          {
            label: isHi ? "राज्य" : "State",
            value: stateName,
            onAction: showActions
              ? () => {
                  setAltState((prev) => !prev);
                  setLastUpdated(isHi ? "राज्य अपडेट किया गया" : "Updated State");
                }
              : undefined,
          },
          {
            label: isHi ? "पिन कोड" : "PIN Code",
            value: altState ? "400001" : "226001",
            mono: monoPin,
          },
        ]}
      />
      {lastUpdated && (
        <span className="component-playground__control-note" role="status">
          {lastUpdated}
        </span>
      )}
    </div>
  );
}

export function SummaryListPlayground() {
  const [variant, setVariant] = useState<"hairline" | "bordered">("hairline");
  const [monoPin, setMonoPin] = useState(true);
  const [showActions, setShowActions] = useState(true);
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  const code = ({ lang }: { lang: "en" | "hi" }) => {
    const hi = lang === "hi";
    const actionProp = showActions ? ", onAction: () => {}" : "";
    return `import { SummaryList } from "@hobiui/react";

<SummaryList${variant !== "hairline" ? `\n  variant="${variant}"` : ""}
  rows={[
    { label: "${hi ? "आवेदक" : "Applicant"}", value: "${hi ? "आरव शर्मा" : "Aarav Sharma"}"${actionProp} },
    { label: "${hi ? "राज्य" : "State"}", value: "${hi ? "उत्तर प्रदेश" : "Uttar Pradesh"}"${actionProp} },
    { label: "${hi ? "पिन कोड" : "PIN Code"}", value: "226001"${monoPin ? ", mono: true" : ""} },
  ]}
/>`;
  };

  return (
    <ComponentPlayground
      title="SummaryList"
      description={isHi ? "विवरण जांचें, बॉर्डर रूप बदलें या “बदलें” बटन पर क्लिक करें।" : "Review structured rows, toggle variant or monospace PIN, and trigger Change actions."}
      code={code}
      controls={(
        <>
          <label className="component-playground__field">
            <span>{isHi ? "रूप" : "Variant"}</span>
            <select value={variant} onChange={(e) => setVariant(e.currentTarget.value as "hairline" | "bordered")}>
              <option value="hairline">hairline</option>
              <option value="bordered">bordered</option>
            </select>
          </label>
          <label className="component-playground__toggle">
            <input type="checkbox" checked={monoPin} onChange={(e) => setMonoPin(e.currentTarget.checked)} />
            <span>{isHi ? "मोनोस्पेस पिन" : "Mono PIN"}</span>
          </label>
          <label className="component-playground__toggle">
            <input type="checkbox" checked={showActions} onChange={(e) => setShowActions(e.currentTarget.checked)} />
            <span>{isHi ? "बदलें बटन दिखाएं" : "Show actions"}</span>
          </label>
        </>
      )}
    >
      <SummaryListPreviewInner variant={variant} monoPin={monoPin} showActions={showActions} />
    </ComponentPlayground>
  );
}

function ToastPreviewInner({
  durationMs,
  toasts,
  onTrigger,
  onDismiss,
  onClearAll,
}: {
  durationMs: number;
  toasts: ToastItem[];
  onTrigger: (isHi: boolean) => void;
  onDismiss: (id: string) => void;
  onClearAll: () => void;
}) {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "center", alignItems: "center" }}>
      <Button variant="solid" size="sm" onClick={() => onTrigger(isHi)}>
        {isHi ? "टोस्ट ट्रिगर करें" : "Trigger toast"}
      </Button>
      {toasts.length > 0 && (
        <Button variant="hairline" size="sm" onClick={onClearAll}>
          {isHi ? `सभी हटाएं (${toasts.length})` : `Clear all (${toasts.length})`}
        </Button>
      )}
      <ToastRegion toasts={toasts} onDismiss={onDismiss} />
      {durationMs === 0 && (
        <span className="component-playground__control-note">
          {isHi ? "स्थायी सूचना: ESC या X से बंद करें।" : "Persistent: dismiss with ESC or close button."}
        </span>
      )}
    </div>
  );
}

export function ToastPlayground() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [variant, setVariant] = useState<ToastVariant>("success");
  const [durationMs, setDurationMs] = useState<number>(4000);
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  const code = ({ lang }: { lang: "en" | "hi" }) => {
    const hi = lang === "hi";
    const title = hi ? `सूचना (${variant})` : `Notice (${variant})`;
    const desc = hi ? "आपके परिवर्तन सहेजे गए हैं।" : "Your changes have been recorded.";
    return `import { ToastRegion } from "@hobiui/react";

<ToastRegion
  toasts={[
    {
      id: "1",
      title: "${title}",
      description: "${desc}",
      variant: "${variant}",${durationMs > 0 ? `\n      duration: ${durationMs},` : ""}
    },
  ]}
  onDismiss={dismiss}
/>`;
  };

  const pushToast = (hi: boolean) => {
    setToasts((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: hi ? `सूचना (${variant})` : `Notice (${variant})`,
        description: hi ? "आपके परिवर्तन सहेजे गए हैं।" : "Your changes have been recorded.",
        variant,
        duration: durationMs > 0 ? durationMs : undefined,
      },
    ]);
  };

  return (
    <ComponentPlayground
      title="Toast"
      description={isHi ? "प्रकार व अवधि चुनें और लाइव टोस्ट सूचना ट्रिगर करें।" : "Choose a variant and duration, then trigger a live notification."}
      code={code}
      controls={(
        <>
          <label className="component-playground__field">
            <span>{isHi ? "प्रकार" : "Variant"}</span>
            <select value={variant} onChange={(e) => setVariant(e.currentTarget.value as ToastVariant)}>
              <option value="info">info</option>
              <option value="success">success</option>
              <option value="warning">warning</option>
              <option value="error">error</option>
            </select>
          </label>
          <label className="component-playground__field">
            <span>{isHi ? "अवधि" : "Duration"}</span>
            <select value={String(durationMs)} onChange={(e) => setDurationMs(Number(e.currentTarget.value))}>
              <option value="4000">4000 ms</option>
              <option value="8000">8000 ms</option>
              <option value="0">{isHi ? "स्थायी (Persistent)" : "Persistent"}</option>
            </select>
          </label>
        </>
      )}
    >
      <ToastPreviewInner
        durationMs={durationMs}
        toasts={toasts}
        onTrigger={pushToast}
        onDismiss={(id) => setToasts((prev) => prev.filter((item) => item.id !== id))}
        onClearAll={() => setToasts([])}
      />
    </ComponentPlayground>
  );
}

function LoadingPreviewInner({
  size,
  progressValue,
  tone,
  skeletonVariant,
  lines,
}: {
  size: SpinnerSize;
  progressValue: number | undefined;
  tone: "brand" | "signal" | "success";
  skeletonVariant: "text" | "block" | "circle";
  lines: number;
}) {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  return (
    <div style={{ display: "grid", gap: "16px", width: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <Spinner size={size} />
        <span style={{ fontSize: "0.875rem" }}>{isHi ? "डेटा लोड हो रहा है..." : "Loading records..."}</span>
      </div>
      <ProgressBar
        value={progressValue}
        tone={tone}
        label={isHi ? "दस्तावेज़ सत्यापन" : "Document verification"}
        showValue
      />
      <Skeleton variant={skeletonVariant} lines={skeletonVariant === "text" ? lines : 1} />
    </div>
  );
}

export function LoadingPlayground() {
  const [size, setSize] = useState<SpinnerSize>("md");
  const [progressOption, setProgressOption] = useState("68");
  const [tone, setTone] = useState<"brand" | "signal" | "success">("brand");
  const [skeletonVariant, setSkeletonVariant] = useState<"text" | "block" | "circle">("text");
  const [lines, setLines] = useState("2");
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  const progressValue = progressOption === "indeterminate" ? undefined : Number(progressOption);

  const code = ({ lang }: { lang: "en" | "hi" }) => {
    const hi = lang === "hi";
    const progressLabel = hi ? "दस्तावेज़ सत्यापन" : "Document verification";
    const progressLine = `<ProgressBar${progressValue !== undefined ? ` value={${progressValue}}` : ""}${tone !== "brand" ? ` tone="${tone}"` : ""} label="${progressLabel}" showValue />`;
    const skeletonLine =
      skeletonVariant === "text"
        ? `<Skeleton lines={${lines}} />`
        : `<Skeleton variant="${skeletonVariant}" />`;
    return `import { ProgressBar, Skeleton, Spinner } from "@hobiui/react";

<Spinner size="${size}" />
${progressLine}
${skeletonLine}`;
  };

  return (
    <ComponentPlayground
      title={isHi ? "Spinner, ProgressBar व Skeleton" : "Spinner, ProgressBar & Skeleton"}
      description={isHi ? "स्पिनर आकार, प्रगति बार और स्केलेटन रूप बदलें।" : "Adjust spinner size, progress value/tone, and skeleton variant."}
      code={code}
      controls={(
        <>
          <label className="component-playground__field">
            <span>{isHi ? "स्पिनर आकार" : "Spinner size"}</span>
            <select value={size} onChange={(e) => setSize(e.currentTarget.value as SpinnerSize)}>
              <option value="sm">sm</option>
              <option value="md">md</option>
              <option value="lg">lg</option>
            </select>
          </label>
          <label className="component-playground__field">
            <span>{isHi ? "प्रगति मान" : "Progress value"}</span>
            <select value={progressOption} onChange={(e) => setProgressOption(e.currentTarget.value)}>
              <option value="indeterminate">{isHi ? "अनिश्चित" : "Indeterminate"}</option>
              <option value="35">35%</option>
              <option value="68">68%</option>
              <option value="100">100%</option>
            </select>
          </label>
          <label className="component-playground__field">
            <span>{isHi ? "प्रगति टोन" : "Progress tone"}</span>
            <select value={tone} onChange={(e) => setTone(e.currentTarget.value as "brand" | "signal" | "success")}>
              <option value="brand">brand</option>
              <option value="signal">signal</option>
              <option value="success">success</option>
            </select>
          </label>
          <label className="component-playground__field">
            <span>{isHi ? "स्केलेटन रूप" : "Skeleton variant"}</span>
            <select value={skeletonVariant} onChange={(e) => setSkeletonVariant(e.currentTarget.value as "text" | "block" | "circle")}>
              <option value="text">text</option>
              <option value="block">block</option>
              <option value="circle">circle</option>
            </select>
          </label>
          {skeletonVariant === "text" && (
            <label className="component-playground__field">
              <span>{isHi ? "पंक्तियाँ" : "Skeleton lines"}</span>
              <select value={lines} onChange={(e) => setLines(e.currentTarget.value)}>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
              </select>
            </label>
          )}
        </>
      )}
    >
      <LoadingPreviewInner
        size={size}
        progressValue={progressValue}
        tone={tone}
        skeletonVariant={skeletonVariant}
        lines={Number(lines)}
      />
    </ComponentPlayground>
  );
}

export function HobiBannerPlayground() {
  const [showSwitcher, setShowSwitcher] = useState(true);
  const [previewLocale, setPreviewLocale] = useState("en-IN");
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");
  const code = showSwitcher
    ? `import { HobiBanner } from "@hobiui/react";\n\n<HobiBanner\n  locales={[\n    { code: "en-IN", label: "English" },\n    { code: "hi-IN", label: "हिन्दी" },\n  ]}\n  onLocaleChange={setLocale}\n/>`
    : `import { HobiBanner } from "@hobiui/react";\n\n<HobiBanner />`;

  return (
    <ComponentPlayground
      title="HobiBanner"
      description={isHi ? "पहचान पट्टी में भाषा स्विचर टॉगल करें।" : "Toggle the built-in bilingual language switcher."}
      code={code}
      controls={(
        <label className="component-playground__toggle">
          <input type="checkbox" checked={showSwitcher} onChange={(e) => setShowSwitcher(e.currentTarget.checked)} />
          <span>{isHi ? "भाषा स्विचर दिखाएं" : "Show language switcher"}</span>
        </label>
      )}
    >
      <div style={{ width: "100%", borderRadius: "8px", overflow: "hidden" }}>
        <HobiBanner
          statement={previewLocale === "hi-IN" ? "होबिकोरा डिज़ाइन सिस्टम द्वारा निर्मित" : "Built with Hobiqora Design System"}
          locales={showSwitcher ? [{ code: "en-IN", label: "English" }, { code: "hi-IN", label: "हिन्दी" }] : undefined}
          onLocaleChange={setPreviewLocale}
        />
      </div>
    </ComponentPlayground>
  );
}

export function ShellPreviewPlayground() {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");
  const code = `import { DotGridMark, HobiBanner, PageContainer, PageHeader, PixelDivider, SiteFooter, SiteHeader } from "@hobiui/react";\n\n<HobiBanner />\n<SiteHeader siteName="Jan Seva Portal" navItems={[{ label: "Home", href: "/", current: true }]} />\n<PageContainer>\n  <PageHeader title="Citizen Portal" />\n</PageContainer>\n<PixelDivider variant="accent" />\n<SiteFooter siteName="Hobiqora" legal="© 2026 Hobiqora" />`;

  return (
    <ComponentPlayground
      title={isHi ? "Hobiqora शेल पूर्वावलोकन" : "Hobiqora Shell Preview"}
      description={isHi ? "एकसमान हेडर, पेज शीर्षक, पिक्सेल विभाजक और फ़ुटर।" : "Unified header, page header, pixel divider, and footer."}
      code={code}
      controls={<DotGridMark size={28} tone="civic" title="Hobiqora" />}
    >
      <div style={{ width: "100%", border: "1px solid var(--hobiui-color-border-subtle)", borderRadius: "8px", overflow: "hidden" }}>
        <SiteHeader
          siteName={isHi ? "जन सेवा" : "Jan Seva"}
          skipToHref=""
          navItems={[{ label: isHi ? "मुख्य" : "Home", href: "#preview-home", current: true }]}
        />
        <PageContainer size="md">
          <PageHeader title={isHi ? "नागरिक डैशबोर्ड" : "Citizen Dashboard"} />
        </PageContainer>
        <PixelDivider variant="accent" />
        <SiteFooter siteName="Hobiqora" legal="© 2026 Hobiqora" />
      </div>
    </ComponentPlayground>
  );
}

function FileUploadPreviewInner({
  multiple,
  enforceMaxSize,
  invalid,
  disabled,
}: {
  multiple: boolean;
  enforceMaxSize: boolean;
  invalid: boolean;
  disabled: boolean;
}) {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  return (
    <div style={{ width: "100%" }}>
      <FormField
        label={isHi ? "प्रमाणपत्र अपलोड करें" : "Supporting document"}
        hint={
          enforceMaxSize
            ? (isHi ? "2 MB तक की PDF, JPG या PNG फ़ाइल चुनें" : "PDF, JPG, or PNG up to 2 MB")
            : (isHi ? "PDF, JPG या PNG फ़ाइल चुनें" : "Select a PDF, JPG, or PNG file")
        }
        error={invalid ? (isHi ? "कृपया मान्य प्रमाणपत्र अपलोड करें।" : "Please upload a valid supporting document.") : undefined}
        reserveStatusSpace={false}
      >
        <FileUpload
          accept=".pdf,.jpg,.png"
          multiple={multiple}
          maxSizeBytes={enforceMaxSize ? 2 * 1024 * 1024 : undefined}
          invalid={invalid}
          disabled={disabled}
        />
      </FormField>
    </div>
  );
}

export function FileUploadPlayground() {
  const [multiple, setMultiple] = useState(false);
  const [enforceMaxSize, setEnforceMaxSize] = useState(true);
  const [invalid, setInvalid] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  const code = ({ lang }: { lang: "en" | "hi" }) => {
    const hi = lang === "hi";
    const label = hi ? "प्रमाणपत्र अपलोड करें" : "Supporting document";
    const hint = enforceMaxSize
      ? (hi ? "2 MB तक की PDF, JPG या PNG फ़ाइल चुनें" : "PDF, JPG, or PNG up to 2 MB")
      : (hi ? "PDF, JPG या PNG फ़ाइल चुनें" : "Select a PDF, JPG, or PNG file");
    return `import { FileUpload, FormField } from "@hobiui/react";

<FormField
  label="${label}"
  hint="${hint}"${invalid ? `\n  error="${hi ? "कृपया मान्य प्रमाणपत्र अपलोड करें।" : "Please upload a valid supporting document."}"` : ""}
>
  <FileUpload
    accept=".pdf,.jpg,.png"${multiple ? "\n    multiple" : ""}${enforceMaxSize ? "\n    maxSizeBytes={2 * 1024 * 1024}" : ""}${invalid ? "\n    invalid" : ""}${disabled ? "\n    disabled" : ""}
  />
</FormField>`;
  };

  return (
    <ComponentPlayground
      title="FileUpload"
      description={isHi ? "फ़ाइल प्रकार/आकार सत्यापन, एकाधिक अपलोड और हटाने का नियंत्रण।" : "Accessible file selector with type and max-size validation, file list, and removal."}
      code={code}
      controls={(
        <>
          <label className="component-playground__toggle">
            <input type="checkbox" checked={multiple} onChange={(e) => setMultiple(e.currentTarget.checked)} />
            <span>{isHi ? "एकाधिक फ़ाइलें (Multiple)" : "Multiple files"}</span>
          </label>
          <label className="component-playground__toggle">
            <input type="checkbox" checked={enforceMaxSize} onChange={(e) => setEnforceMaxSize(e.currentTarget.checked)} />
            <span>{isHi ? "अधिकतम 2 MB सीमा" : "Max 2 MB"}</span>
          </label>
          <label className="component-playground__toggle">
            <input type="checkbox" checked={invalid} onChange={(e) => setInvalid(e.currentTarget.checked)} />
            <span>{isHi ? "अमान्य (Invalid)" : "Invalid"}</span>
          </label>
          <label className="component-playground__toggle">
            <input type="checkbox" checked={disabled} onChange={(e) => setDisabled(e.currentTarget.checked)} />
            <span>{isHi ? "अक्षम (Disabled)" : "Disabled"}</span>
          </label>
        </>
      )}
    >
      <FileUploadPreviewInner
        multiple={multiple}
        enforceMaxSize={enforceMaxSize}
        invalid={invalid}
        disabled={disabled}
      />
    </ComponentPlayground>
  );
}

export function SideNavLinkPlayground() {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");
  const code = `import { Link, SideNav } from "@hobiui/react";\n\n<SideNav\n  items={[\n    { label: "Overview", href: "#overview", current: true },\n    { label: "Eligibility", href: "#eligibility" },\n  ]}\n/>\n<Link href="https://ui.hobiqora.in" external>Hobi UI</Link>`;

  return (
    <ComponentPlayground
      title={isHi ? "SideNav व Link" : "SideNav & Link"}
      description={isHi ? "पोर्टल साइड नेविगेशन और बाहरी लिंक।" : "Nested section navigation and external link cue."}
      code={code}
      controls={<Link href="https://ui.hobiqora.in" external>{isHi ? "होबी यूआई" : "Hobi UI"}</Link>}
    >
      <div style={{ width: "100%" }}>
        <SideNav
          items={[
            {
              label: isHi ? "परिचय" : "Overview",
              href: "#overview",
              current: true,
              items: [{ label: isHi ? "पात्रता" : "Eligibility", href: "#eligibility" }],
            },
            { label: isHi ? "दस्तावेज़" : "Documents", href: "#documents" },
          ]}
        />
      </div>
    </ComponentPlayground>
  );
}
