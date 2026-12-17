import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  Alert,
  Badge,
  Breadcrumb,
  Card,
  DotGridMark,
  HobiBanner,
  HobiProvider,
  PageContainer,
  PageHeader,
  Pagination,
  PixelDivider,
  SiteFooter,
  SiteHeader,
  Steps,
} from "../index";

describe("Hobiqora ecosystem shell components", () => {
  it("renders HobiBanner with localized attribution and language toggle", async () => {
    const user = userEvent.setup();
    const onLocaleChange = vi.fn();

    render(
      <HobiProvider locale="hi-IN">
        <HobiBanner
          locales={[
            { code: "en-IN", label: "English" },
            { code: "hi-IN", label: "हिन्दी" },
          ]}
          onLocaleChange={onLocaleChange}
        />
      </HobiProvider>,
    );

    expect(screen.getByText("होबिकोरा डिज़ाइन सिस्टम द्वारा निर्मित")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "हिन्दी" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "English" }));
    expect(onLocaleChange).toHaveBeenCalledWith("en-IN");
  });

  it("renders SiteHeader with skip link, current page link, and accessible mobile menu", async () => {
    const user = userEvent.setup();
    render(
      <SiteHeader
        siteName="Jan Seva Portal"
        subtitle="Hobiqora Civic Suite"
        navItems={[
          { label: "Home", href: "/", current: true },
          { label: "Schemes", href: "/schemes" },
        ]}
      />,
    );

    expect(screen.getByRole("link", { name: "Skip to main content" })).toHaveAttribute("href", "#main-content");
    const desktopNav = screen.getByRole("navigation", { name: "Primary" });
    expect(within(desktopNav).getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");

    const menuButton = screen.getByRole("button", { name: "Open navigation menu" });
    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    await user.click(menuButton);
    expect(menuButton).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("navigation", { name: "Primary" })).toHaveLength(2);

    await user.keyboard("{Escape}");
    expect(menuButton).toHaveAttribute("aria-expanded", "false");
  });

  it("renders SiteFooter, PageContainer, PageHeader, DotGridMark, and PixelDivider", () => {
    render(
      <PageContainer size="md">
        <PageHeader
          eyebrow={<Badge variant="civic">Verified Service</Badge>}
          title="Citizen Portal"
          description="Unified portal experience."
        />
        <DotGridMark title="Hobiqora emblem" tone="civic" />
        <PixelDivider variant="accent" />
        <SiteFooter
          siteName="Hobiqora"
          columns={[{ heading: "Portal", links: [{ label: "Help", href: "/help" }] }]}
          legal="© 2026 Hobiqora"
        />
      </PageContainer>,
    );

    expect(screen.getByRole("heading", { level: 1, name: "Citizen Portal" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Hobiqora emblem" })).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toHaveTextContent("© 2026 Hobiqora");
  });

  it("renders DotGridMark signal tone with Vermilion highlight dot", () => {
    const { container } = render(<DotGridMark title="Signal emblem" tone="signal" />);
    expect(screen.getByRole("img", { name: "Signal emblem" })).toBeInTheDocument();
    expect(container.querySelector(".hobiui-dot-grid__dot--signal")).toBeInTheDocument();
    expect(container.querySelector(".hobiui-dot-grid__dot--emerald")).not.toBeInTheDocument();
  });
});

describe("Core institutional pattern components", () => {
  it("renders Alert with semantic role and localized dismiss button", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();

    render(
      <HobiProvider locale="hi-IN">
        <Alert variant="error" title="त्रुटि" dismissible onDismiss={onDismiss}>
          पिन कोड मान्य नहीं है।
        </Alert>
      </HobiProvider>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("पिन कोड मान्य नहीं है।");
    await user.click(screen.getByRole("button", { name: "सूचना बंद करें" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("renders Breadcrumb with ordered list and current page link", () => {
    render(
      <Breadcrumb
        items={[
          { label: "Home", href: "/" },
          { label: "Services", href: "/services" },
          { label: "Certificates", href: "/services/certificates" },
        ]}
      />,
    );

    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(nav).getByRole("list")).toBeInTheDocument();
    expect(within(nav).getByRole("link", { name: "Certificates" })).toHaveAttribute("aria-current", "page");
  });

  it("renders Card, Pagination, and Steps with expected ARIA semantics", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    const onStepSelect = vi.fn();

    render(
      <div>
        <Card title="Aadhaar Update" description="Online verification" footer={<span>Free service</span>}>
          Submit address proof.
        </Card>
        <Pagination currentPage={3} totalPages={10} onPageChange={onPageChange} />
        <Steps
          currentStep={1}
          onStepSelect={onStepSelect}
          steps={[
            { title: "Applicant" },
            { title: "Documents" },
            { title: "Review" },
          ]}
        />
      </div>,
    );

    expect(screen.getByRole("heading", { level: 3, name: "Aadhaar Update" })).toBeInTheDocument();

    const pagination = screen.getByRole("navigation", { name: "Pagination" });
    expect(within(pagination).getByRole("button", { name: "Page 3" })).toHaveAttribute("aria-current", "page");
    await user.click(within(pagination).getByRole("button", { name: "Next" }));
    expect(onPageChange).toHaveBeenCalledWith(4);

    const stepsNav = screen.getByRole("navigation", { name: "Progress" });
    const items = within(stepsNav).getAllByRole("listitem");
    expect(items[1]).toHaveAttribute("aria-current", "step");
    await user.click(within(stepsNav).getByRole("button", { name: "Applicant" }));
    expect(onStepSelect).toHaveBeenCalledWith(0);
  });
});
