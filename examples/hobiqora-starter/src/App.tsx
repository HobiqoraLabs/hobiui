import { useEffect, useState } from "react";
import {
  AgricultureIcon,
  CitizenServicesIcon,
  DocumentVerifiedIcon,
  IndiaGateIcon,
  MoonIcon,
  NamasteIcon,
  RupeeIcon,
  SunIcon,
} from "@hobiui/icons";
import {
  Alert,
  Badge,
  Breadcrumb,
  Button,
  Card,
  DataTable,
  HobiBanner,
  HobiProvider,
  INDIAN_STATES_AND_UTS,
  Input,
  PageContainer,
  PageHeader,
  Pagination,
  PixelDivider,
  Select,
  SiteFooter,
  SiteHeader,
  Steps,
  formatINR,
  formatIndianDate,
  formatIndianMobile,
  isValidIndianMobile,
  isValidIndianPinCode,
} from "@hobiui/react";

type StarterLocale = "en-IN" | "hi-IN";

interface SchemeRow {
  id: string;
  nameEn: string;
  nameHi: string;
  category: "agriculture" | "citizen" | "document";
  grant: number;
  updatedAt: string;
}

const SCHEMES: SchemeRow[] = [
  { id: "1", nameEn: "Rural Digital Access Grant", nameHi: "ग्रामीण डिजिटल पहुंच अनुदान", category: "citizen", grant: 250000, updatedAt: "2026-08-15" },
  { id: "2", nameEn: "Solar Irrigation Subsidy", nameHi: "सौर सिंचाई सहायता योजना", category: "agriculture", grant: 120000, updatedAt: "2026-09-02" },
  { id: "3", nameEn: "Verified Skill Certificate", nameHi: "सत्यापित कौशल प्रमाणपत्र", category: "document", grant: 45000, updatedAt: "2026-10-12" },
];

export default function App() {
  const [locale, setLocale] = useState<StarterLocale>("en-IN");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [page, setPage] = useState(1);
  const [currentStep, setCurrentStep] = useState(0);
  const [fullName, setFullName] = useState("");
  const [mobile, setMobile] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [stateCode, setStateCode] = useState("UP");
  const [submitted, setSubmitted] = useState(false);

  const isHi = locale === "hi-IN";

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const mobileInvalid = mobile.length > 0 && !isValidIndianMobile(mobile);
  const pinInvalid = pinCode.length > 0 && !isValidIndianPinCode(pinCode);
  const canSubmit = fullName.trim().length > 1 && isValidIndianMobile(mobile) && isValidIndianPinCode(pinCode);

  return (
    <HobiProvider locale={locale} syncDocument>
      <HobiBanner
        locales={[
          { code: "en-IN", label: "English" },
          { code: "hi-IN", label: "हिन्दी" },
        ]}
        onLocaleChange={(next) => setLocale(next as StarterLocale)}
        actions={
          <button
            type="button"
            className="starter-theme-btn"
            onClick={() => setTheme((prev) => (prev === "light" ? "dark" : "light"))}
          >
            {theme === "dark" ? <SunIcon size={14} aria-hidden="true" /> : <MoonIcon size={14} aria-hidden="true" />}
            <span>{theme === "dark" ? (isHi ? "लाइट" : "Light") : (isHi ? "डार्क" : "Dark")}</span>
          </button>
        }
      />

      <SiteHeader
        siteName={isHi ? "जन सेवा पोर्टल" : "Jan Seva Portal"}
        subtitle={isHi ? "होबिकोरा इकोसिस्टम संदर्भ ऐप" : "Hobiqora Ecosystem Starter"}
        navItems={[
          { label: isHi ? "मुख्य पृष्ठ" : "Home", href: "#home", current: true },
          { label: isHi ? "योजनाएं" : "Schemes", href: "#schemes" },
          { label: isHi ? "आवेदन" : "Apply", href: "#apply" },
        ]}
      />

      <main id="main-content" tabIndex={-1}>
        <PageContainer>
          <div className="starter-main">
            <PageHeader
              breadcrumb={
                <Breadcrumb
                  items={[
                    { label: isHi ? "मुख्य पृष्ठ" : "Home", href: "#home" },
                    { label: isHi ? "नागरिक सेवाएं" : "Citizen Services", href: "#schemes" },
                    { label: isHi ? "आवेदन पोर्टल" : "Application Portal", href: "#apply" },
                  ]}
                />
              }
              eyebrow={
                <Badge variant="civic">
                  <CitizenServicesIcon size={14} aria-hidden="true" />
                  {isHi ? "होबिकोरा सत्यापित" : "Hobiqora Verified"}
                </Badge>
              }
              title={isHi ? "सार्वजनिक सेवा और अनुदान पोर्टल" : "Public Service & Grant Portal"}
              description={
                isHi
                  ? "एक ही डिज़ाइन भाषा, हिन्दी/अंग्रेज़ी सहायता और भारतीय मानकों के साथ निर्मित उदाहरण पोर्टल।"
                  : "A reference portal demonstrating Hobiqora ecosystem consistency, bilingual Hindi/English support, and Indian formatting."
              }
            />

            <Alert
              variant="info"
              title={isHi ? "सेवा सूचना" : "Service Notice"}
              icon={<NamasteIcon size={20} aria-hidden="true" />}
            >
              {isHi
                ? "सभी आवेदन शुल्क भारतीय रुपये (₹) में प्रदर्शित किए जाते हैं और 6-अंकीय पिन कोड सत्यापित होते हैं।"
                : "All grant amounts use Indian Rupee (₹) lakh/crore grouping with 6-digit PIN verification."}
            </Alert>

            <Steps
              currentStep={currentStep}
              onStepSelect={setCurrentStep}
              steps={[
                { title: isHi ? "आवेदक विवरण" : "Applicant Details", description: isHi ? "नाम, मोबाइल और राज्य" : "Name, +91 mobile & state" },
                { title: isHi ? "दस्तावेज़ जांच" : "Verification", description: isHi ? "पिन कोड और विवरण पुष्टि" : "PIN & eligibility review" },
                { title: isHi ? "पूर्ण" : "Submitted", description: isHi ? "पावती प्राप्त करें" : "Download receipt" },
              ]}
            />

            <PixelDivider variant="accent" />

            <div className="starter-grid">
              <Card
                id="apply"
                title={isHi ? "नया आवेदन" : "New Application"}
                description={isHi ? "कृपया मान्य भारतीय मोबाइल नंबर और पिन कोड दर्ज करें।" : "Enter a valid Indian mobile number and 6-digit PIN code."}
              >
                <form
                  className="starter-form"
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (!canSubmit) return;
                    setSubmitted(true);
                    setCurrentStep(2);
                  }}
                >
                  <div className="starter-field">
                    <label htmlFor="applicant-name">{isHi ? "पूरा नाम" : "Full name"}</label>
                    <Input
                      id="applicant-name"
                      value={fullName}
                      onChange={(event) => setFullName(event.currentTarget.value)}
                      placeholder={isHi ? "उदा. आरव शर्मा" : "e.g. Aarav Sharma"}
                    />
                  </div>

                  <div className="starter-field">
                    <label htmlFor="applicant-mobile">{isHi ? "मोबाइल नंबर (+91)" : "Mobile number (+91)"}</label>
                    <Input
                      id="applicant-mobile"
                      type="tel"
                      value={mobile}
                      invalid={mobileInvalid}
                      onChange={(event) => setMobile(event.currentTarget.value)}
                      placeholder="9876543210"
                    />
                    {mobileInvalid && (
                      <span className="starter-error">
                        {isHi ? "कृपया 10 अंकों का मान्य भारतीय मोबाइल नंबर लिखें।" : "Enter a valid 10-digit Indian mobile number."}
                      </span>
                    )}
                  </div>

                  <div className="starter-field">
                    <label htmlFor="applicant-state">{isHi ? "राज्य / केंद्र शासित प्रदेश" : "State / Union Territory"}</label>
                    <Select
                      id="applicant-state"
                      value={stateCode}
                      onChange={(event) => setStateCode(event.currentTarget.value)}
                    >
                      {INDIAN_STATES_AND_UTS.map((region) => (
                        <option key={region.code} value={region.code}>
                          {isHi ? region.nameHi : region.name}
                        </option>
                      ))}
                    </Select>
                  </div>

                  <div className="starter-field">
                    <label htmlFor="applicant-pin">{isHi ? "पिन कोड (PIN Code)" : "PIN Code"}</label>
                    <Input
                      id="applicant-pin"
                      inputMode="numeric"
                      value={pinCode}
                      invalid={pinInvalid}
                      onChange={(event) => setPinCode(event.currentTarget.value)}
                      placeholder="226001"
                    />
                    {pinInvalid && (
                      <span className="starter-error">
                        {isHi ? "कृपया 6 अंकों का मान्य पिन कोड दर्ज करें।" : "Enter a valid 6-digit Indian PIN code."}
                      </span>
                    )}
                  </div>

                  <Button type="submit" disabled={!canSubmit}>
                    <DocumentVerifiedIcon size={18} aria-hidden="true" />
                    {isHi ? "आवेदन जमा करें" : "Submit application"}
                  </Button>

                  {submitted && (
                    <Alert variant="success" title={isHi ? "आवेदन प्राप्त हुआ" : "Application received"}>
                      {isHi
                        ? `${fullName} (${formatIndianMobile(mobile)}) का आवेदन दर्ज हो गया है।`
                        : `Recorded application for ${fullName} (${formatIndianMobile(mobile)}).`}
                    </Alert>
                  )}
                </form>
              </Card>

              <Card
                id="schemes"
                title={
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <RupeeIcon size={18} aria-hidden="true" />
                    {isHi ? "सक्रिय योजना अनुदान" : "Active Scheme Grants"}
                  </span>
                }
                description={isHi ? "राशि और दिनांक सक्रिय भाषा के अनुसार स्वतः फ़ॉर्मेट होते हैं।" : "Amounts and dates format automatically for the active locale."}
                footer={<Pagination currentPage={page} totalPages={3} onPageChange={setPage} />}
              >
                <DataTable<SchemeRow>
                  caption={isHi ? "प्रमुख लोक सेवा योजनाएं" : "Featured public service schemes"}
                  getRowId={(row) => row.id}
                  data={SCHEMES}
                  columns={[
                    {
                      id: "name",
                      header: isHi ? "योजना" : "Scheme",
                      rowHeader: true,
                      sortValue: (row) => (isHi ? row.nameHi : row.nameEn),
                      cell: (row) => (
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                          {row.category === "agriculture" ? (
                            <AgricultureIcon size={16} aria-hidden="true" />
                          ) : row.category === "document" ? (
                            <DocumentVerifiedIcon size={16} aria-hidden="true" />
                          ) : (
                            <IndiaGateIcon size={16} aria-hidden="true" />
                          )}
                          <span>{isHi ? row.nameHi : row.nameEn}</span>
                        </span>
                      ),
                    },
                    {
                      id: "grant",
                      header: isHi ? "अनुदान (₹)" : "Grant (₹)",
                      sortValue: (row) => row.grant,
                      cell: (row) => formatINR(row.grant, { locale, maximumFractionDigits: 0 }),
                    },
                    {
                      id: "updated",
                      header: isHi ? "अद्यतन तिथि" : "Updated",
                      cell: (row) => formatIndianDate(row.updatedAt, { locale }),
                    },
                  ]}
                />
              </Card>
            </div>
          </div>
        </PageContainer>
      </main>

      <SiteFooter
        siteName={isHi ? "होबिकोरा जन सेवा" : "Hobiqora Jan Seva"}
        description={
          isHi
            ? "हर डिजिटल उत्पाद में एकसमान डिज़ाइन, सुलभता और भारतीय पहचान।"
            : "Consistent design, accessibility, and Indian identity across every web product."
        }
        columns={[
          {
            heading: isHi ? "सेवाएं" : "Services",
            links: [
              { label: isHi ? "योजनाएं" : "Schemes", href: "#schemes" },
              { label: isHi ? "नया आवेदन" : "New Application", href: "#apply" },
            ],
          },
          {
            heading: isHi ? "मानक" : "Standards",
            links: [
              { label: isHi ? "सुलभता" : "Accessibility", href: "#main-content" },
              { label: isHi ? "स्थानीयकरण" : "Localization", href: "#main-content" },
            ],
          },
        ]}
        legal={isHi ? "© 2026 होबिकोरा • Hobi UI से निर्मित" : "© 2026 Hobiqora • Built with Hobi UI"}
        meta={isHi ? "अंग्रेज़ी और हिन्दी में उपलब्ध" : "Available in English & हिन्दी"}
      />
    </HobiProvider>
  );
}
