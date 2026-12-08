import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Accordion,
  FileUpload,
  FormField,
  HobiProvider,
  Input,
  Link,
  SideNav,
  Skeleton,
  Spinner,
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
});
