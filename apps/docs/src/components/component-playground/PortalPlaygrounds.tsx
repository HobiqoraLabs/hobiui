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
  type SpinnerSize,
  type TextareaSize,
  type ToastItem,
  type ToastVariant,
  useHobiLocale,
} from "@hobiui/react";
import ComponentPlayground from "./ComponentPlayground";

export function AlertPlayground() {
  const [variant, setVariant] = useState<AlertVariant>("info");
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");
  const code = `import { Alert } from "@hobiui/react";\n\n<Alert variant="${variant}" title="${isHi ? "सेवा सूचना" : "Service notice"}">\n  ${isHi ? "आवेदन जमा करने की अंतिम तिथि 30 नवंबर है।" : "Applications remain open until 30 November."}\n</Alert>`;

  return (
    <ComponentPlayground
      title={isHi ? "Alert उदाहरण" : "Alert"}
      description={isHi ? "स्थिति के अनुसार प्रकार बदलें।" : "Switch semantic notice variants."}
      code={code}
      controls={(
        <label className="component-playground__field">
          <span>{isHi ? "प्रकार" : "Variant"}</span>
          <select value={variant} onChange={(e) => setVariant(e.currentTarget.value as AlertVariant)}>
            <option value="info">info</option>
            <option value="success">success</option>
            <option value="warning">warning</option>
            <option value="error">error</option>
          </select>
        </label>
      )}
    >
      <Alert variant={variant} title={isHi ? "सेवा सूचना" : "Service notice"}>
        {isHi ? "आवेदन जमा करने की अंतिम तिथि 30 नवंबर है।" : "Applications remain open until 30 November."}
      </Alert>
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

export function AccordionPlayground() {
  const [exclusive, setExclusive] = useState(true);
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");
  const code = `import { Accordion } from "@hobiui/react";\n\n<Accordion\n  ${exclusive ? "exclusive\n  " : ""}items={[\n    { title: "Eligibility", content: "Open to Indian residents.", defaultOpen: true },\n    { title: "Processing time", content: "Typically 7 working days." },\n  ]}\n/>`;

  return (
    <ComponentPlayground
      title="Accordion"
      description={isHi ? "नेटिव details/summary आधारित अनुभाग।" : "Native details/summary disclosure group."}
      code={code}
      controls={(
        <label className="component-playground__toggle">
          <input type="checkbox" checked={exclusive} onChange={(e) => setExclusive(e.currentTarget.checked)} />
          <span>{isHi ? "एक समय में एक खुला (Exclusive)" : "Exclusive"}</span>
        </label>
      )}
    >
      <div style={{ width: "100%" }}>
        <Accordion
          exclusive={exclusive}
          items={[
            {
              title: isHi ? "पात्रता क्या है?" : "Who is eligible?",
              content: isHi ? "सभी भारतीय निवासी ऑनलाइन आवेदन कर सकते हैं।" : "All Indian residents can apply online.",
              defaultOpen: true,
            },
            {
              title: isHi ? "प्रक्रिया में कितना समय लगता है?" : "How long does processing take?",
              content: isHi ? "सामान्यतः 7 कार्य दिवस।" : "Typically 7 working days.",
            },
          ]}
        />
      </div>
    </ComponentPlayground>
  );
}

export function CardBadgePlayground() {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");
  const code = `import { Badge, Button, Card } from "@hobiui/react";\n\n<Card\n  title="Digital Certificate"\n  description="Instant verification"\n  header={<Badge variant="civic">Verified</Badge>}\n  footer={<Button size="sm">Apply</Button>}\n>\n  Download digitally signed documents.\n</Card>`;

  return (
    <ComponentPlayground
      title={isHi ? "Card व Badge" : "Card & Badge"}
      description={isHi ? "विभिन्न बैज रंगों के साथ कार्ड।" : "Institutional card with semantic civic and saffron badges."}
      code={code}
      controls={(
        <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
          <Badge variant="neutral">neutral</Badge>
          <Badge variant="brand">brand</Badge>
          <Badge variant="accent">accent</Badge>
          <Badge variant="civic">civic</Badge>
        </div>
      )}
    >
      <Card
        interactive
        title={isHi ? "डिजिटल प्रमाणपत्र" : "Digital Certificate"}
        description={isHi ? "तत्काल सत्यापन सेवा" : "Instant verification service"}
        header={
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <Badge variant="civic">
              <CitizenServicesIcon size={13} aria-hidden="true" />
              {isHi ? "सत्यापित" : "Verified"}
            </Badge>
            <Badge variant="accent">
              <RupeeIcon size={13} aria-hidden="true" />
              {isHi ? "निःशुल्क" : "Free"}
            </Badge>
          </div>
        }
        footer={<Button size="sm">{isHi ? "आवेदन करें" : "Apply now"}</Button>}
      >
        {isHi ? "अपने प्रमाणपत्र सुरक्षित रूप से डाउनलोड करें।" : "Download digitally signed citizen records."}
      </Card>
    </ComponentPlayground>
  );
}

export function BreadcrumbPlayground() {
  const [depth, setDepth] = useState("3");
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  const allItems = [
    { label: isHi ? "मुख्य पृष्ठ" : "Home", href: "#home" },
    { label: isHi ? "नागरिक सेवाएं" : "Citizen Services", href: "#services" },
    { label: isHi ? "प्रमाणपत्र" : "Certificates", href: "#certificates" },
    { label: isHi ? "निवास प्रमाण" : "Domicile Record", href: "#domicile" },
  ];
  const visibleItems = allItems.slice(0, Number(depth));
  const code = `import { Breadcrumb } from "@hobiui/react";\n\n<Breadcrumb\n  items={[\n${visibleItems.map((item) => `    { label: "${item.label}", href: "${item.href}" },`).join("\n")}\n  ]}\n/>`;

  return (
    <ComponentPlayground
      title="Breadcrumb"
      description={isHi ? "पदानुक्रम स्तर की संख्या बदलें।" : "Adjust trail depth to preview hierarchy levels."}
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
      <div style={{ width: "100%" }}>
        <Breadcrumb items={visibleItems.map((item) => ({ ...item, onClick: () => undefined }))} />
      </div>
    </ComponentPlayground>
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

  const code = `import { Pagination } from "@hobiui/react";\n\n<Pagination\n  currentPage={${clampedPage}}\n  totalPages={${total}}\n  siblingCount={${siblings}}\n  onPageChange={setPage}\n/>`;

  return (
    <ComponentPlayground
      title="Pagination"
      description={isHi ? "पृष्ठ बदलें और कुल पृष्ठ/एलिप्सिस समायोजित करें।" : "Navigate pages and adjust totalPages or siblingCount."}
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
              <option value="1">1</option>
              <option value="2">2</option>
            </select>
          </label>
        </>
      )}
    >
      <Pagination
        currentPage={clampedPage}
        totalPages={total}
        siblingCount={siblings}
        onPageChange={setPage}
      />
    </ComponentPlayground>
  );
}

export function StepsPlayground() {
  const [currentStep, setCurrentStep] = useState(1);
  const [orientation, setOrientation] = useState<"horizontal" | "vertical">("horizontal");
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");

  const code = `import { Steps } from "@hobiui/react";\n\n<Steps\n  currentStep={${currentStep}}\n  orientation="${orientation}"\n  onStepSelect={setCurrentStep}\n  steps={[\n    { title: "Details", description: "Name & mobile" },\n    { title: "Documents", description: "Upload proof" },\n    { title: "Submit", description: "Final review" },\n  ]}\n/>`;

  return (
    <ComponentPlayground
      title="Steps"
      description={isHi ? "दिशा बदलें या पूर्ण किए गए चरण पर क्लिक करें।" : "Switch orientation or click a completed step."}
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
        </>
      )}
    >
      <div style={{ width: "100%" }}>
        <Steps
          currentStep={currentStep}
          orientation={orientation}
          onStepSelect={setCurrentStep}
          steps={[
            { title: isHi ? "विवरण" : "Details", description: isHi ? "नाम व मोबाइल" : "Name & mobile" },
            { title: isHi ? "दस्तावेज़" : "Documents", description: isHi ? "प्रमाण अपलोड" : "Upload proof" },
            { title: isHi ? "पुष्टि" : "Submit", description: isHi ? "अंतिम समीक्षा" : "Final review" },
          ]}
        />
      </div>
    </ComponentPlayground>
  );
}

export function SummaryListPlayground() {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");
  const code = `import { SummaryList } from "@hobiui/react";\n\n<SummaryList\n  rows={[\n    { label: "Applicant", value: "Aarav Sharma", onAction: () => {} },\n    { label: "State", value: "Uttar Pradesh" },\n  ]}\n/>`;

  return (
    <ComponentPlayground
      title="SummaryList"
      description={isHi ? "अंतिम सबमिशन से पहले विवरण जांचें।" : "Review submitted details with inline edit triggers."}
      code={code}
      controls={<span className="component-playground__control-note">{isHi ? "पंक्तियाँ समीक्षा के लिए हैं।" : "Structured key-value rows."}</span>}
    >
      <div style={{ width: "100%" }}>
        <SummaryList
          rows={[
            { label: isHi ? "आवेदक" : "Applicant", value: isHi ? "आरव शर्मा" : "Aarav Sharma", onAction: () => undefined },
            { label: isHi ? "राज्य" : "State", value: isHi ? "उत्तर प्रदेश" : "Uttar Pradesh", onAction: () => undefined },
            { label: isHi ? "पिन कोड" : "PIN Code", value: "226001" },
          ]}
        />
      </div>
    </ComponentPlayground>
  );
}

export function ToastPlayground() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [variant, setVariant] = useState<ToastVariant>("success");
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");
  const code = `import { ToastRegion } from "@hobiui/react";\n\n<ToastRegion\n  toasts={[{ id: "1", title: "Saved", description: "Draft saved.", variant: "${variant}", duration: 4000 }]}\n  onDismiss={dismiss}\n/>`;

  const pushToast = () => {
    setToasts((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        title: isHi ? "संदेश" : `Notice (${variant})`,
        description: isHi ? "आपका ड्राफ्ट सुरक्षित कर लिया गया है।" : "Your changes have been recorded.",
        variant,
        duration: 4000,
      },
    ]);
  };

  return (
    <ComponentPlayground
      title="Toast"
      description={isHi ? "प्रकार चुनें और लाइव टोस्ट सूचना दिखाएं।" : "Choose a variant and trigger a live notification."}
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
          <Button size="sm" onClick={pushToast}>
            {isHi ? "सूचना दिखाएं" : "Show toast"}
          </Button>
        </>
      )}
    >
      <div style={{ display: "grid", gap: "8px", justifyItems: "center" }}>
        <Button variant="hairline" size="sm" onClick={pushToast}>
          {isHi ? "टोस्ट ट्रिगर करें" : "Trigger toast"}
        </Button>
        <ToastRegion toasts={toasts} onDismiss={(id) => setToasts((prev) => prev.filter((item) => item.id !== id))} />
      </div>
    </ComponentPlayground>
  );
}

export function LoadingPlayground() {
  const [size, setSize] = useState<SpinnerSize>("md");
  const [lines, setLines] = useState("2");
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");
  const code = `import { ProgressBar, Skeleton, Spinner } from "@hobiui/react";\n\n<Spinner size="${size}" />\n<ProgressBar value={68} label="${isHi ? "दस्तावेज़ सत्यापन" : "Document verification"}" showValue />\n<Skeleton lines={${lines}} />`;

  return (
    <ComponentPlayground
      title={isHi ? "Spinner, ProgressBar व Skeleton" : "Spinner, ProgressBar & Skeleton"}
      description={isHi ? "स्पिनर आकार, प्रगति बार और स्केलेटन पंक्तियाँ बदलें।" : "Adjust spinner size, progress bar, and skeleton line count."}
      code={code}
      controls={(
        <>
          <label className="component-playground__field">
            <span>{isHi ? "आकार" : "Spinner size"}</span>
            <select value={size} onChange={(e) => setSize(e.currentTarget.value as SpinnerSize)}>
              <option value="sm">sm</option>
              <option value="md">md</option>
              <option value="lg">lg</option>
            </select>
          </label>
          <label className="component-playground__field">
            <span>{isHi ? "पंक्तियाँ" : "Skeleton lines"}</span>
            <select value={lines} onChange={(e) => setLines(e.currentTarget.value)}>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
            </select>
          </label>
        </>
      )}
    >
      <div style={{ display: "grid", gap: "16px", width: "100%" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <Spinner size={size} />
          <span style={{ fontSize: "0.875rem" }}>{isHi ? "डेटा लोड हो रहा है..." : "Loading records..."}</span>
        </div>
        <ProgressBar
          value={68}
          label={isHi ? "दस्तावेज़ सत्यापन" : "Document verification"}
          showValue
        />
        <Skeleton lines={Number(lines)} />
      </div>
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

export function FileUploadPlayground() {
  const { locale } = useHobiLocale();
  const isHi = locale.startsWith("hi");
  const code = `import { FileUpload, FormField } from "@hobiui/react";\n\n<FormField label="Supporting document" hint="PDF or JPG up to 2 MB">\n  <FileUpload accept=".pdf,.jpg,.png" />\n</FormField>`;

  return (
    <ComponentPlayground
      title="FileUpload"
      description={isHi ? "दस्तावेज़ चुनने और हटाने का नियंत्रण।" : "Accessible file selector with file list and removal."}
      code={code}
      controls={<span className="component-playground__control-note">{isHi ? "कोई भी फ़ाइल चुनें।" : "Select a sample file."}</span>}
    >
      <div style={{ width: "100%" }}>
        <FormField
          label={isHi ? "प्रमाणपत्र अपलोड करें" : "Supporting document"}
          hint={isHi ? "PDF या JPG फ़ाइल चुनें" : "Select a PDF or JPG file"}
        >
          <FileUpload accept=".pdf,.jpg,.png" />
        </FormField>
      </div>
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
