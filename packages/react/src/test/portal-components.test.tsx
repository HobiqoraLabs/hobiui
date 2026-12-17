import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Accordion,
  Alert,
  Button,
  Card,
  Dialog,
  FileUpload,
  FormField,
  HobiBanner,
  HobiProvider,
  Input,
  Link,
  SideNav,
  Skeleton,
  Spinner,
  Steps,
  SummaryList,
  Textarea,
  ToastRegion,
} from "../index";

describe("Extended portal form components", () => {
  it("connects FormField label, hint, error, and invalid state to Input with addons", () => {
    render(
      <HobiProvider locale="hi-IN">
        <FormField
          label="पिन कोड"
          hint="6 अंक दर्ज करें"
          error="अमान्य पिन कोड"
          required
        >
          <Input startAddon="IN" defaultValue="000" />
        </FormField>
      </HobiProvider>,
    );

    const input = screen.getByRole("textbox", { name: /पिन कोड/ });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("6 अंक दर्ज करें अमान्य पिन कोड");
    expect(screen.getByText("IN")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("अमान्य पिन कोड");
  });

  it("renders Textarea with accessible invalid state", () => {
    render(
      <FormField label="Address" optional error="Address is required">
        <Textarea placeholder="Enter street address" />
      </FormField>,
    );

    const textarea = screen.getByRole("textbox", { name: /Address/ });
    expect(textarea).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("(optional)")).toBeInTheDocument();
  });

  it("supports Textarea size, autoResize, tabularNums, and FormField validMessage / required aria-invalid baseline", () => {
    const { container } = render(
      <>
        <FormField label="PIN Code" required validMessage="Verified PIN">
          <Input defaultValue="110001" />
        </FormField>
        <FormField label="Notes" optional reserveStatusSpace={false}>
          <Textarea size="sm" autoResize tabularNums rows={2} placeholder="Structured notes" />
        </FormField>
      </>,
    );

    const pinInput = screen.getByRole("textbox", { name: /PIN Code/ });
    expect(pinInput).toHaveAttribute("aria-invalid", "false");
    expect(pinInput).toHaveAttribute("required");
    expect(screen.getByText("Verified PIN")).toBeInTheDocument();

    const notes = screen.getByRole("textbox", { name: /Notes/ });
    expect(notes).toHaveClass("hobiui-textarea--sm", "hobiui-textarea--auto", "hobiui-input--tabular");
    expect(notes).toHaveAttribute("rows", "2");
    expect(container.querySelectorAll(".hobiui-field__status-slot")).toHaveLength(1);
  });

  it("handles FileUpload selection and removal with localized labels", async () => {
    const user = userEvent.setup();
    const onFilesChange = vi.fn();
    const file = new File(["aadhaar"], "id-proof.pdf", { type: "application/pdf" });

    render(
      <HobiProvider locale="hi-IN">
        <FileUpload accept=".pdf" onFilesChange={onFilesChange} />
      </HobiProvider>,
    );

    expect(screen.getByText("कोई फ़ाइल नहीं चुनी गई")).toBeInTheDocument();
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(fileInput, file);

    expect(screen.getByText("id-proof.pdf")).toBeInTheDocument();
    expect(onFilesChange).toHaveBeenLastCalledWith([file]);

    await user.click(screen.getByRole("button", { name: "हटाएं id-proof.pdf" }));
    expect(onFilesChange).toHaveBeenLastCalledWith([]);
  });

  it("rejects disallowed file types and oversized files in FileUpload", async () => {
    const user = userEvent.setup({ applyAccept: false });
    const onRejectedFiles = vi.fn();
    const badTypeFile = new File(["hello"], "notes.txt", { type: "text/plain" });
    const bigPdf = new File(["0123456789012345"], "large.pdf", { type: "application/pdf" });

    render(
      <FileUpload
        accept=".pdf,.jpg"
        maxSizeBytes={10}
        onRejectedFiles={onRejectedFiles}
      />,
    );

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(fileInput, badTypeFile);
    expect(screen.getByRole("alert")).toHaveTextContent("Unsupported file format.");
    expect(fileInput).toHaveAttribute("aria-invalid", "true");
    expect(onRejectedFiles).toHaveBeenLastCalledWith([{ file: badTypeFile, reason: "type" }]);

    await user.upload(fileInput, bigPdf);
    expect(screen.getByRole("alert")).toHaveTextContent("File exceeds maximum allowed size.");
    expect(onRejectedFiles).toHaveBeenLastCalledWith([{ file: bigPdf, reason: "size" }]);
  });
});

describe("Content, navigation, and feedback components", () => {
  it("renders Accordion with native details disclosure and optional exclusive mode", async () => {
    const user = userEvent.setup();
    render(
      <Accordion
        exclusive
        aria-label="FAQ"
        items={[
          { title: "Eligibility", content: "Open to Indian residents.", defaultOpen: true },
          { title: "Fees", content: "No application fee." },
        ]}
      />,
    );

    const firstDetails = screen.getByText("Eligibility").closest("details");
    const secondDetails = screen.getByText("Fees").closest("details");
    expect(firstDetails).toHaveAttribute("open");
    expect(firstDetails?.getAttribute("name")).toBeTruthy();
    expect(firstDetails?.getAttribute("name")).toBe(secondDetails?.getAttribute("name"));

    await user.click(screen.getByText("Fees"));
    expect(secondDetails).toHaveAttribute("open");
  });

  it("renders SummaryList with localized Change action", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();

    render(
      <HobiProvider locale="hi-IN">
        <SummaryList
          rows={[
            { label: "नाम", value: "आरव शर्मा", onAction },
            { label: "राज्य", value: "उत्तर प्रदेश" },
          ]}
        />
      </HobiProvider>,
    );

    await user.click(screen.getByRole("button", { name: "बदलें" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("renders Card hairline variant and Steps numeric counters under compact density", () => {
    render(
      <HobiProvider locale="hi-IN" density="compact" radius="architectural">
        <Card variant="hairline" title="आवेदन सारांश" description="समीक्षा करें">
          <SummaryList
            rows={[{ label: "राशि", value: "₹1,45,000.00", mono: true }]}
          />
        </Card>
        <Steps
          currentStep={1}
          steps={[
            { title: "विवरण" },
            { title: "दस्तावेज़" },
            { title: "पुष्टि" },
          ]}
        />
      </HobiProvider>,
    );

    expect(screen.getByText("आवेदन सारांश").closest("article")).toHaveClass("hobiui-card--hairline");
    expect(screen.getByText("₹1,45,000.00")).toHaveClass("hobiui-summary-list__value--mono");
    expect(screen.getByText("02")).toBeInTheDocument();
    expect(screen.getByText("03")).toBeInTheDocument();
  });

  it("renders SideNav and Link with active and external attributes", () => {
    render(
      <div>
        <SideNav
          aria-label="Portal sections"
          items={[
            {
              label: "Overview",
              href: "/overview",
              current: true,
              items: [{ label: "Guidelines", href: "/guidelines" }],
            },
          ]}
        />
        <Link href="https://ui.hobiqora.in" external>
          Hobi UI Docs
        </Link>
      </div>,
    );

    const nav = screen.getByRole("navigation", { name: "Portal sections" });
    expect(within(nav).getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "Guidelines" })).toBeInTheDocument();

    const extLink = screen.getByRole("link", { name: "Hobi UI Docs" });
    expect(extLink).toHaveAttribute("target", "_blank");
    expect(extLink).toHaveAttribute("rel", "noopener noreferrer");
    expect(extLink).toHaveAttribute("aria-description", "Opens in a new tab");
  });

  it("localizes SideNav default aria-label, Link external cue, and controlled HobiBanner activeLocale", () => {
    render(
      <HobiProvider locale="hi-IN">
        <SideNav items={[{ label: "परिचय", href: "#overview", current: true }]} />
        <Link href="https://ui.hobiqora.in" external>
          दस्तावेज़
        </Link>
        <HobiBanner
          activeLocale="en-IN"
          locales={[
            { code: "en-IN", label: "English" },
            { code: "hi-IN", label: "हिन्दी" },
          ]}
          onLocaleChange={vi.fn()}
        />
      </HobiProvider>,
    );

    expect(screen.getByRole("navigation", { name: "अनुभाग" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "दस्तावेज़" })).toHaveAttribute(
      "aria-description",
      "नए टैब में खुलता है",
    );
    expect(screen.getByRole("button", { name: "English" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "हिन्दी" })).toHaveAttribute("aria-pressed", "false");
  });

  it("renders ToastRegion, Spinner, and Skeleton with localized accessible statuses", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();

    const { container } = render(
      <HobiProvider locale="hi-IN">
        <ToastRegion
          toasts={[{ id: "t1", title: "सहेजा गया", description: "विवरण सुरक्षित हो गए हैं।", variant: "success" }]}
          onDismiss={onDismiss}
        />
        <Spinner />
        <Skeleton lines={3} />
      </HobiProvider>,
    );

    expect(screen.getByRole("region", { name: "सूचनाएं" })).toBeInTheDocument();
    expect(screen.getByText("लोड हो रहा है...")).toBeInTheDocument();
    expect(container.querySelectorAll(".hobiui-skeleton")).toHaveLength(3);

    await user.click(screen.getByRole("button", { name: "सूचना बंद करें" }));
    expect(onDismiss).toHaveBeenCalledWith("t1");
  });

  it("dismisses Alert and Toast via keyboard and renders long Hindi Dialog footer actions", async () => {
    const user = userEvent.setup();
    const onAlertDismiss = vi.fn();
    const onToastDismiss = vi.fn();

    render(
      <HobiProvider locale="hi-IN">
        <Alert variant="warning" title="चेतावनी" dismissible onDismiss={onAlertDismiss}>
          दस्तावेज़ सत्यापन लंबित है।
        </Alert>
        <ToastRegion
          toasts={[{ id: "t2", title: "त्रुटि", description: "कनेक्शन विफल रहा।", variant: "error" }]}
          onDismiss={onToastDismiss}
        />
        <Dialog
          open
          title="आवेदन जमा करें"
          onOpenChange={vi.fn()}
          footer={
            <>
              <Button variant="tactile">समीक्षा के लिए वापस जाएं</Button>
              <Button variant="signal">स्थायी रूप से सुरक्षित करें</Button>
            </>
          }
        >
          <p>कृपया सभी विवरण जाँच लें।</p>
        </Dialog>
      </HobiProvider>,
    );

    await user.click(screen.getAllByRole("button", { name: "सूचना बंद करें" })[0]);
    expect(onAlertDismiss).toHaveBeenCalledTimes(1);

    const toastClose = screen.getAllByRole("button", { name: "सूचना बंद करें" })[1];
    toastClose.focus();
    await user.keyboard("{Escape}");
    expect(onToastDismiss).toHaveBeenCalledWith("t2");

    expect(screen.getByRole("button", { name: "स्थायी रूप से सुरक्षित करें" })).toBeInTheDocument();
  });
});
