import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Button,
  DataTable,
  Dialog,
  FormField,
  HobiProvider,
  INDIAN_STATES_AND_UTS,
  Input,
  ProgressBar,
  Select,
  SplitButton,
  Tabs,
  formatINR,
  formatIndianAadhaar,
  formatIndianDate,
  formatIndianMobile,
  formatIndianNumber,
  getIndianRegionName,
  isValidIndianAadhaar,
  isValidIndianIfsc,
  isValidIndianMobile,
  isValidIndianPan,
  isValidIndianPinCode,
  useHobiLocale,
} from "../index";

function LocaleProbe() {
  const { locale, dir } = useHobiLocale();
  return <span data-testid="locale-probe">{`${locale}:${dir}`}</span>;
}

describe("HobiProvider and component localization", () => {
  it("applies Hindi component labels and lang/dir attributes under hi-IN", () => {
    const onOpenChange = vi.fn();
    render(
      <HobiProvider locale="hi-IN">
        <LocaleProbe />
        <Tabs items={[{ value: "one", label: "पहला", content: "सामग्री" }]} />
        <DataTable caption="सूची" columns={[]} data={[]} />
        <Dialog open title="पुष्टि" onOpenChange={onOpenChange}>
          <p>क्या आप जारी रखना चाहते हैं?</p>
        </Dialog>
      </HobiProvider>,
    );

    const probe = screen.getByTestId("locale-probe");
    expect(probe).toHaveTextContent("hi-IN:ltr");
    expect(probe.parentElement).toHaveAttribute("lang", "hi-IN");
    expect(probe.parentElement).toHaveAttribute("dir", "ltr");

    expect(screen.getByRole("tablist", { name: "टैब" })).toBeInTheDocument();
    expect(screen.getByRole("table", { name: "सूची" })).toHaveTextContent("दिखाने के लिए कोई पंक्ति नहीं है।");
    expect(screen.getByRole("button", { name: "संवाद बंद करें" })).toBeInTheDocument();
  });

  it("supports registering future Indian languages with fallback to English", () => {
    render(
      <HobiProvider
        locale="ta-IN"
        locales={{
          "ta-IN": {
            dialog: { closeLabel: "உரையாடலை மூடு" },
          },
        }}
      >
        <DataTable caption="Tamil table" columns={[]} data={[]} />
        <Dialog open title="அறிவிப்பு" onOpenChange={vi.fn()}>
          <p>உள்ளடக்கம்</p>
        </Dialog>
      </HobiProvider>,
    );

    expect(screen.getByRole("button", { name: "உரையாடலை மூடு" })).toBeInTheDocument();
    expect(screen.getByRole("table", { name: "Tamil table" })).toHaveTextContent("No rows to display.");
  });

  it("infers RTL direction automatically for RTL locales like Urdu", () => {
    render(
      <HobiProvider locale="ur-IN">
        <LocaleProbe />
      </HobiProvider>,
    );

    const probe = screen.getByTestId("locale-probe");
    expect(probe).toHaveTextContent("ur-IN:rtl");
    expect(probe.parentElement).toHaveAttribute("dir", "rtl");
  });

  it("sorts Devanagari text with the active locale collator", async () => {
    const user = userEvent.setup();
    type Row = { city: string };
    const columns = [
      { id: "city", header: "शहर", rowHeader: true, sortValue: (row: Row) => row.city, cell: (row: Row) => row.city },
    ];
    const data: Row[] = [{ city: "वाराणसी" }, { city: "अयोध्या" }, { city: "काशी" }];

    render(
      <HobiProvider locale="hi-IN">
        <DataTable caption="शहर सूची" columns={columns} data={data} />
      </HobiProvider>,
    );

    const table = screen.getByRole("table", { name: "शहर सूची" });
    await user.click(within(table).getByRole("button", { name: /शहर/ }));
    expect(within(table).getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual([
      "अयोध्या",
      "काशी",
      "वाराणसी",
    ]);
  });

  it("syncs document lang and dir when syncDocument is enabled and restores on unmount", () => {
    document.documentElement.lang = "en";
    document.documentElement.removeAttribute("dir");

    const { unmount } = render(
      <HobiProvider locale="hi-IN" syncDocument wrap={false}>
        <span>content</span>
      </HobiProvider>,
    );

    expect(document.documentElement).toHaveAttribute("lang", "hi-IN");
    expect(document.documentElement).toHaveAttribute("dir", "ltr");

    unmount();
    expect(document.documentElement).toHaveAttribute("lang", "en");
    expect(document.documentElement).not.toHaveAttribute("dir");
  });

  it("exposes theme, radius, and density modes and localizes Wave 1 button & progress labels in Hindi", () => {
    const { unmount } = render(
      <HobiProvider
        locale="hi-IN"
        theme="dark"
        radius="architectural"
        density="compact"
        syncDocument
      >
        <Button status="loading">सहेजें</Button>
        <Button variant="destructive" holdToConfirm>हटाएं</Button>
        <SplitButton
          label="प्रस्तुत करें"
          onClick={vi.fn()}
          items={[{ id: "draft", label: "ड्राफ़्ट सहेजें", onSelect: vi.fn() }]}
        />
        <ProgressBar value={65} />
      </HobiProvider>,
    );

    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(document.documentElement).toHaveAttribute("data-radius", "architectural");
    expect(document.documentElement).toHaveAttribute("data-density", "compact");

    expect(screen.getByRole("button", { name: "लोड हो रहा है..." })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "हटाएं" })).toHaveAccessibleDescription(
      "पुष्टि के लिए दबाए रखें",
    );
    expect(screen.getByRole("button", { name: "अन्य विकल्प" })).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "प्रगति" })).toBeInTheDocument();

    unmount();
    expect(document.documentElement).not.toHaveAttribute("data-theme");
    expect(document.documentElement).not.toHaveAttribute("data-radius");
    expect(document.documentElement).not.toHaveAttribute("data-density");
  });
});

describe("India-first formatting and validation utilities", () => {
  it("formats INR and Indian numbers with lakh/crore grouping", () => {
    expect(formatINR(123456.5)).toBe("₹1,23,456.50");
    expect(formatINR(100000, { maximumFractionDigits: 0, showSymbol: false })).toBe("1,00,000");
    expect(formatIndianNumber(10000000)).toBe("1,00,00,000");
    expect(formatINR(Number.NaN)).toBe("");
  });

  it("formats Indian dates and rejects invalid dates safely", () => {
    const sample = new Date(Date.UTC(2026, 7, 15, 12, 0, 0));
    expect(formatIndianDate(sample, { timeZone: "UTC" })).toBe("15/08/2026");
    expect(formatIndianDate("not-a-date")).toBe("");
  });

  it("validates and formats Indian mobile numbers and PIN codes", () => {
    expect(isValidIndianMobile("+91 98765-43210")).toBe(true);
    expect(isValidIndianMobile("09876543210")).toBe(true);
    expect(isValidIndianMobile("1234567890")).toBe(false);
    expect(formatIndianMobile("9876543210")).toBe("+91 98765 43210");
    expect(formatIndianMobile("+919876543210", { withCountryCode: false })).toBe("98765 43210");

    expect(isValidIndianPinCode("110001")).toBe(true);
    expect(isValidIndianPinCode("010001")).toBe(false);
    expect(isValidIndianPinCode("11001")).toBe(false);

    expect(isValidIndianPan("abcde1234f")).toBe(true);
    expect(isValidIndianPan("12345")).toBe(false);
    expect(isValidIndianIfsc("SBIN0000691")).toBe(true);
    expect(isValidIndianIfsc("SBIN1000691")).toBe(false);
    expect(isValidIndianAadhaar("2345 6789 0123")).toBe(true);
    expect(isValidIndianAadhaar("1234 5678 9012")).toBe(false);
    expect(formatIndianAadhaar("234567890123")).toBe("2345 6789 0123");
    expect(formatIndianAadhaar("234567890123", { masked: true })).toBe("XXXX XXXX 0123");
  });

  it("renders localized Indian state Select preset and FormField validation in English and Hindi", () => {
    const { rerender } = render(
      <HobiProvider locale="en-IN">
        <FormField label="State" validMessage="Verified">
          <Select preset="indian-states" placeholder="Choose state" defaultValue="" />
        </FormField>
      </HobiProvider>,
    );

    const enSelect = screen.getByRole("combobox", { name: "State" });
    expect(within(enSelect).getByRole("option", { name: "Uttar Pradesh" })).toBeInTheDocument();
    expect(screen.getByText("Verified")).toBeInTheDocument();

    rerender(
      <HobiProvider locale="hi-IN">
        <FormField label="राज्य" optional>
          <Select preset="indian-states" placeholder="राज्य चुनें" defaultValue="" />
        </FormField>
        <FormField label="मोबाइल नंबर" required error="अमान्य मोबाइल नंबर">
          <Input indianFormat="mobile" startAddon="+91" />
        </FormField>
      </HobiProvider>,
    );

    const hiSelect = screen.getByRole("combobox", { name: /राज्य/ });
    expect(within(hiSelect).getByRole("option", { name: "उत्तर प्रदेश" })).toBeInTheDocument();
    expect(screen.getByText("(वैकल्पिक)")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("अमान्य मोबाइल नंबर");
  });

  it("provides all 36 Indian states and union territories in English and Hindi", () => {
    expect(INDIAN_STATES_AND_UTS).toHaveLength(36);
    expect(getIndianRegionName("UP", "en-IN")).toBe("Uttar Pradesh");
    expect(getIndianRegionName("up", "hi-IN")).toBe("उत्तर प्रदेश");
    expect(getIndianRegionName("DL", "hi")).toBe("दिल्ली");
    expect(getIndianRegionName("XX")).toBeUndefined();
  });
});
