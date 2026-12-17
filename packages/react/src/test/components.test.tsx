import { createRef } from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CheckIcon, SearchIcon } from "../../../icons/src";
import { Badge } from "../components/badge/Badge";
import { Button } from "../components/button/Button";
import { Card } from "../components/card/Card";
import { ButtonGroup, IconButton, SplitButton } from "../components/button/ButtonPatterns";
import { Checkbox } from "../components/checkbox/Checkbox";
import { DataTable } from "../components/data-table/DataTable";
import { Dialog } from "../components/dialog/Dialog";
import { Input } from "../components/input/Input";
import { ProgressBar, Spinner } from "../components/loading/Loading";
import { Radio } from "../components/radio/Radio";
import { Select } from "../components/select/Select";
import { Switch } from "../components/switch/Switch";
import { Tabs } from "../components/tabs/Tabs";
import { Tooltip } from "../components/tooltip/Tooltip";

describe("Button", () => {
  it("keeps native button behavior and exposes its active state", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button active variant="outline" onClick={onClick}>Save</Button>);

    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveAttribute("data-active", "true");
    expect(button).toHaveClass("hobiui-button--outline");

    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not activate when disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button disabled onClick={onClick}>Save</Button>);

    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("supports tactile variants, latching LED toggles, and command shortcuts", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <>
        <Button variant="signal" shortcut="⌘S" onClick={onClick}>Deploy</Button>
        <Button variant="tactile" pressed led="emerald">Sync</Button>
      </>,
    );

    const deploy = screen.getByRole("button", { name: "Deploy" });
    expect(deploy).toHaveClass("hobiui-button--signal");
    expect(deploy.querySelector(".hobiui-button__kbd")).toHaveTextContent("⌘S");
    await user.click(deploy);
    expect(onClick).toHaveBeenCalledTimes(1);

    const sync = screen.getByRole("button", { name: "Sync" });
    expect(sync).toHaveAttribute("aria-pressed", "true");
    expect(sync).toHaveAttribute("data-active", "true");
    expect(sync.querySelector(".hobiui-button__led--emerald")).toBeInTheDocument();
  });

  it("morphs across idle, loading, and success states without duplicate active labels", () => {
    const { rerender } = render(<Button status="idle">Submit</Button>);
    const btn = screen.getByRole("button", { name: "Submit" });
    expect(btn).toHaveAttribute("data-status", "idle");
    expect(btn).not.toBeDisabled();

    rerender(<Button status="loading">Submit</Button>);
    expect(btn).toHaveAttribute("data-status", "loading");
    expect(btn).toHaveAttribute("aria-busy", "true");
    expect(btn).toBeDisabled();
    expect(btn).toHaveAccessibleName("Loading...");

    rerender(<Button status="success">Submit</Button>);
    expect(btn).toHaveAttribute("data-status", "success");
    expect(btn).not.toBeDisabled();
    expect(btn).toHaveAccessibleName("Done");
  });

  it("requires full 1.2s hold-to-confirm and cancels cleanly on early release", () => {
    vi.useFakeTimers();
    try {
      const onConfirm = vi.fn();

      render(
        <Button variant="destructive" holdToConfirm onConfirm={onConfirm}>
          Delete record
        </Button>,
      );

      const button = screen.getByRole("button", { name: "Delete record" });

      // Early pointer release cancels without firing onConfirm
      fireEvent.pointerDown(button, { button: 0 });
      expect(button).toHaveAttribute("data-holding", "true");
      act(() => {
        vi.advanceTimersByTime(600);
      });
      fireEvent.pointerUp(button);
      act(() => {
        vi.advanceTimersByTime(1000);
      });
      expect(onConfirm).not.toHaveBeenCalled();

      // Full 1200ms hold fires onConfirm
      fireEvent.pointerDown(button, { button: 0 });
      act(() => {
        vi.advanceTimersByTime(1200);
      });
      expect(onConfirm).toHaveBeenCalledTimes(1);
      expect(button).not.toHaveAttribute("data-holding");
    } finally {
      vi.useRealTimers();
    }
  });

  it("renders IconButton, ButtonGroup, SplitButton, Badge, and ProgressBar", async () => {
    const user = userEvent.setup();
    const onPrimary = vi.fn();
    const onExportCsv = vi.fn();

    render(
      <>
        <IconButton label="Search" icon={<SearchIcon size={16} />} />
        <IconButton label="Verify" tooltip="Check signature status" icon={<CheckIcon size={16} />} />
        <ButtonGroup aria-label="View density">
          <Button variant="tactile" active>Table</Button>
          <Button variant="tactile">Grid</Button>
        </ButtonGroup>
        <SplitButton
          label="Publish"
          onClick={onPrimary}
          items={[
            { id: "csv", label: "Export CSV", shortcut: "⌘E", onSelect: onExportCsv },
            { id: "archive", label: "Archive", destructive: true, onSelect: vi.fn() },
          ]}
        />
        <Badge variant="success" dot mono>v1.0.0</Badge>
        <ProgressBar label="Upload" value={42} max={100} />
      </>,
    );

    const searchBtn = screen.getByRole("button", { name: "Search" });
    expect(searchBtn).toHaveClass("hobiui-icon-button");
    expect(searchBtn).not.toHaveAttribute("aria-describedby");

    const verifyBtn = screen.getByRole("button", { name: "Verify" });
    expect(verifyBtn).toHaveAttribute("aria-describedby");

    expect(screen.getByRole("group", { name: "View density" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Publish" }));
    expect(onPrimary).toHaveBeenCalledTimes(1);

    const trigger = screen.getByRole("button", { name: "More actions" });
    trigger.focus();
    await user.keyboard("{ArrowDown}");
    const csvItem = await screen.findByRole("menuitem", { name: /Export CSV/ });
    expect(csvItem).toHaveFocus();
    await user.click(csvItem);
    expect(onExportCsv).toHaveBeenCalledTimes(1);

    expect(screen.getByText("v1.0.0")).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Upload" })).toHaveAttribute("value", "42");
    expect(screen.getByText("42%")).toBeInTheDocument();
  });

  it("forwards refs on Button and icons for React 18/19 compatibility", () => {
    const buttonRef = createRef<HTMLButtonElement>();
    const iconRef = createRef<SVGSVGElement>();
    render(
      <Button ref={buttonRef}>
        <SearchIcon ref={iconRef} />
        Ref check
      </Button>,
    );

    expect(buttonRef.current).toBeInstanceOf(HTMLButtonElement);
    expect(iconRef.current).toBeInstanceOf(SVGSVGElement);
  });
});

describe("form controls", () => {
  it("marks an invalid input for assistive technology", () => {
    render(<><label htmlFor="email">Email</label><Input id="email" invalid /></>);

    expect(screen.getByRole("textbox", { name: "Email" })).toHaveAttribute("aria-invalid", "true");
  });

  it("toggles a checkbox and connects its helper description", async () => {
    const user = userEvent.setup();
    render(<Checkbox label="Accept terms" description="Required to continue" />);

    const checkbox = screen.getByRole("checkbox", { name: /Accept terms/ });
    const descriptionId = checkbox.getAttribute("aria-describedby");
    expect(descriptionId).toBeTruthy();
    expect(document.getElementById(descriptionId!)).toHaveTextContent("Required to continue");

    await user.click(checkbox);
    expect(checkbox).toBeChecked();
  });

  it("keeps radio options in one native selection group", async () => {
    const user = userEvent.setup();
    render(<>
      <Radio name="plan" value="basic" label="Basic" />
      <Radio name="plan" value="pro" label="Pro" />
    </>);

    const basic = screen.getByRole("radio", { name: "Basic" });
    const pro = screen.getByRole("radio", { name: "Pro" });
    await user.click(basic);
    await user.click(pro);

    expect(pro).toBeChecked();
    expect(basic).not.toBeChecked();
  });

  it("exposes switch state and its description", async () => {
    const user = userEvent.setup();
    render(<Switch label="Email alerts" description="Receive weekly updates" />);

    const toggle = screen.getByRole("switch", { name: /Email alerts/ });
    expect(document.getElementById(toggle.getAttribute("aria-describedby")!)).toHaveTextContent("Receive weekly updates");
    await user.click(toggle);
    expect(toggle).toBeChecked();
  });

  it("forwards labels and invalid state to the native select", async () => {
    const user = userEvent.setup();
    render(<>
      <label htmlFor="workspace">Workspace</label>
      <Select id="workspace" invalid defaultValue="docs">
        <option value="docs">Docs</option>
        <option value="components">Components</option>
      </Select>
    </>);

    const select = screen.getByRole("combobox", { name: "Workspace" });
    expect(select).toHaveAttribute("aria-invalid", "true");
    await user.selectOptions(select, "components");
    expect(select).toHaveValue("components");
  });

  it("propagates invalid and aria-invalid states on Checkbox, Radio, and Switch", () => {
    render(
      <>
        <Checkbox label="Confirm consent" aria-invalid="true" />
        <Radio name="tier" value="standard" label="Standard tier" aria-invalid="true" />
        <Switch label="High contrast" invalid />
      </>,
    );

    const consent = screen.getByRole("checkbox", { name: "Confirm consent" });
    expect(consent.closest("label")).toHaveAttribute("data-invalid", "true");

    const tier = screen.getByRole("radio", { name: "Standard tier" });
    expect(tier.closest("label")).toHaveAttribute("data-invalid", "true");

    const contrastSwitch = screen.getByRole("switch", { name: "High contrast" });
    expect(contrastSwitch).toHaveAttribute("aria-invalid", "true");
    expect(contrastSwitch.closest("label")).toHaveAttribute("data-invalid", "true");
  });

  it("applies tabular-nums Indian input formatting presets and checkbox indeterminate state", () => {
    render(
      <>
        <label htmlFor="pan">PAN</label>
        <Input id="pan" indianFormat="pan" defaultValue="ABCDE1234F" />
        <label htmlFor="pin">PIN</label>
        <Input id="pin" indianFormat="pin" defaultValue="110001" />
        <Checkbox label="Select all" indeterminate />
        <Switch label="Signal mode" tone="signal" />
      </>,
    );

    const pan = screen.getByRole("textbox", { name: "PAN" });
    expect(pan).toHaveClass("hobiui-input--tabular");
    expect(pan).toHaveAttribute("maxlength", "10");

    const pin = screen.getByRole("textbox", { name: "PIN" });
    expect(pin).toHaveClass("hobiui-input--tabular");
    expect(pin).toHaveAttribute("inputmode", "numeric");
    expect(pin).toHaveAttribute("maxlength", "6");

    const selectAll = screen.getByRole("checkbox", { name: "Select all" }) as HTMLInputElement;
    expect(selectAll.indeterminate).toBe(true);

    const signalSwitch = screen.getByRole("switch", { name: "Signal mode" });
    expect(signalSwitch.closest(".hobiui-switch")).toHaveClass("hobiui-switch--signal");
  });

  it("normalizes Indian Aadhaar, PAN, PIN, and mobile inputs dynamically while typing", async () => {
    const user = userEvent.setup();
    render(
      <>
        <label htmlFor="aadhaar-live">Aadhaar</label>
        <Input id="aadhaar-live" indianFormat="aadhaar" startAddon="IN" />
        <label htmlFor="pan-live">PAN live</label>
        <Input id="pan-live" indianFormat="pan" />
        <label htmlFor="mobile-live">Mobile live</label>
        <Input id="mobile-live" indianFormat="mobile" startAddon="+91" />
      </>,
    );

    const aadhaar = screen.getByRole("textbox", { name: "Aadhaar" });
    await user.type(aadhaar, "12ab345678901299");
    expect(aadhaar).toHaveValue("1234 5678 9012");

    const pan = screen.getByRole("textbox", { name: "PAN live" });
    await user.type(pan, "abc-de1234f");
    expect(pan).toHaveValue("ABCDE1234F");

    const mobile = screen.getByRole("textbox", { name: "Mobile live" });
    await user.type(mobile, "98ab76543210");
    expect(mobile).toHaveValue("98765 43210");
    expect(mobile).toHaveAttribute("maxlength", "11");
  });
});

describe("Tabs", () => {
  it("changes the selected panel with arrow keys and skips disabled tabs", async () => {
    const user = userEvent.setup();
    render(<Tabs aria-label="Examples" items={[
      { value: "preview", label: "Preview", content: "Preview content" },
      { value: "disabled", label: "Disabled", content: "Hidden content", disabled: true },
      { value: "code", label: "Code", content: "Code content" },
    ]} />);

    const preview = screen.getByRole("tab", { name: "Preview" });
    await user.click(preview);
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("tab", { name: "Code" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Code content");
  });
});

describe("DataTable", () => {
  it("sorts rows and announces the active sort direction", async () => {
    const user = userEvent.setup();
    type PackageRow = { name: string; version: string };
    const columns = [
      { id: "name", header: "Name", rowHeader: true, sortValue: (row: PackageRow) => row.name, cell: (row: PackageRow) => row.name },
      { id: "version", header: "Version", cell: (row: PackageRow) => row.version },
    ];
    const data: PackageRow[] = [{ name: "Tokens", version: "0.1.0" }, { name: "Icons", version: "0.1.0" }];

    render(<DataTable<PackageRow>
      caption="Packages"
      columns={columns}
      data={data}
    />);

    const table = screen.getByRole("table", { name: "Packages" });
    const sortButton = within(table).getByRole("button", { name: /Name/ });
    expect(sortButton).toHaveAttribute("aria-description", "Sortable");
    await user.click(sortButton);
    expect(within(table).getByRole("columnheader", { name: /Name/ })).toHaveAttribute("aria-sort", "ascending");
    expect(within(table).getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual(["Icons", "Tokens"]);
    const status = screen.getByRole("status");
    expect(table.contains(status)).toBe(false);
    expect(status).toHaveTextContent(/Name.*ascending/i);

    await user.click(sortButton);
    expect(within(table).getByRole("columnheader", { name: /Name/ })).toHaveAttribute("aria-sort", "descending");
    expect(status).toHaveTextContent(/Name.*descending/i);

    await user.click(sortButton);
    expect(within(table).getByRole("columnheader", { name: /Name/ })).not.toHaveAttribute("aria-sort");
    expect(within(table).getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual(["Tokens", "Icons"]);
    expect(status).toHaveTextContent("");
  });

  it("shows the configured empty state", () => {
    render(<DataTable caption="Empty list" columns={[]} data={[]} emptyMessage="Nothing here yet" />);
    expect(screen.getByRole("table", { name: "Empty list" })).toHaveTextContent("Nothing here yet");
  });

  it("supports searchable filtering, numeric columns, loading state, and keyboard row activation", async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    type GrantRow = { id: string; district: string; amount: string };
    const columns = [
      { id: "id", header: "ID", numeric: true, cell: (r: GrantRow) => r.id },
      { id: "district", header: "District", rowHeader: true, sortValue: (r: GrantRow) => r.district, cell: (r: GrantRow) => r.district },
      { id: "amount", header: "Grant", numeric: true, cell: (r: GrantRow) => r.amount },
    ];
    const data: GrantRow[] = [
      { id: "01", district: "Varanasi", amount: "₹1,45,000.00" },
      { id: "02", district: "Lucknow", amount: "₹2,10,000.00" },
    ];

    const { rerender } = render(
      <DataTable<GrantRow>
        caption="District Grants"
        columns={columns}
        data={data}
        searchable
        onRowClick={onRowClick}
      />,
    );

    const search = screen.getByRole("searchbox", { name: "Filter rows..." });
    await user.type(search, "Varanasi");
    expect(screen.getByText("1/2")).toBeInTheDocument();
    expect(screen.queryByText("Lucknow")).not.toBeInTheDocument();

    const row = screen.getByRole("rowheader", { name: "Varanasi" }).closest("tr")!;
    expect(row).toHaveAttribute("tabindex", "0");
    row.focus();
    await user.keyboard("{Enter}");
    expect(onRowClick).toHaveBeenCalledWith(data[0], 0);

    rerender(<DataTable<GrantRow> caption="District Grants" columns={columns} data={data} loading />);
    expect(screen.getByRole("table", { name: "District Grants" })).toHaveAttribute("aria-busy", "true");
    expect(screen.getByText("Loading table data...")).toBeInTheDocument();
  });
});

describe("Dialog and Tooltip", () => {
  it("exposes dialog title and description and reports close", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(<Dialog open title="Delete item" description="This cannot be undone." onOpenChange={onOpenChange}>
      <p>Confirm removal?</p>
    </Dialog>);

    const dialog = screen.getByRole("dialog", { name: "Delete item" });
    expect(dialog).toHaveAccessibleDescription("This cannot be undone.");
    expect(screen.getByRole("button", { name: "Close dialog" })).toHaveTextContent("ESC");
    await user.click(screen.getByRole("button", { name: "Close dialog" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("closes Dialog on Escape when closeOnEscape is enabled and blocks when disabled", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <Dialog open title="Confirm action" closeOnEscape={false} onOpenChange={onOpenChange}>
        <Button>Stay</Button>
      </Dialog>,
    );

    screen.getByRole("button", { name: "Stay" }).focus();
    await user.keyboard("{Escape}");
    expect(onOpenChange).not.toHaveBeenCalled();

    rerender(
      <Dialog open title="Confirm action" closeOnEscape onOpenChange={onOpenChange}>
        <Button>Stay</Button>
      </Dialog>,
    );
    screen.getByRole("button", { name: "Stay" }).focus();
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("associates tooltip help, placement, shortcut chip, and Escape dismissal with its trigger", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Search by name" shortcut="⌘K" placement="bottom">
        <button type="button">Search</button>
      </Tooltip>,
    );

    const trigger = screen.getByRole("button", { name: "Search" });
    expect(trigger.closest(".hobiui-tooltip")).toHaveAttribute("data-placement", "bottom");
    const tooltipId = trigger.getAttribute("aria-describedby");
    expect(tooltipId).toBeTruthy();
    const tooltip = document.getElementById(tooltipId!)!;
    expect(tooltip).toHaveAttribute("role", "tooltip");
    expect(tooltip).toHaveTextContent("Search by name");
    expect(tooltip.querySelector(".hobiui-tooltip__kbd")).toHaveTextContent("⌘K");

    trigger.focus();
    await user.keyboard("{Escape}");
    expect(trigger.closest(".hobiui-tooltip")).toHaveAttribute("data-dismissed", "true");
  });

  it("exposes an accessible status label on Spinner", () => {
    const { rerender } = render(<Spinner />);
    expect(screen.getByRole("status", { name: "Loading..." })).toBeInTheDocument();

    rerender(<Spinner label="Saving draft" />);
    expect(screen.getByRole("status", { name: "Saving draft" })).toBeInTheDocument();
  });

  it("supports Card orientation, mediaAspect, and optional slots on an article root", () => {
    const { container, rerender } = render(
      <Card
        orientation="horizontal"
        mediaAspect="portrait"
        media={<img src="/demo.png" alt="Demo" />}
        title="Records Portal"
        description="Official archive"
      />,
    );

    const article = container.querySelector("article.hobiui-card");
    expect(article).toBeInTheDocument();
    expect(article).toHaveClass("hobiui-card--horizontal");
    expect(article).toHaveAttribute("data-orientation", "horizontal");
    expect(article).toHaveAttribute("data-media-aspect", "portrait");
    expect(article?.querySelector(".hobiui-card__media")).toBeInTheDocument();
    expect(article?.querySelector(".hobiui-card__body")).not.toBeInTheDocument();
    expect(article?.querySelector(".hobiui-card__footer")).not.toBeInTheDocument();

    rerender(<Card title="Text only" />);
    expect(article?.querySelector(".hobiui-card__media")).not.toBeInTheDocument();
    expect(article).not.toHaveAttribute("data-media-aspect");
  });

  it("forwards Dialog size, tone, closedby attributes, and data-autofocus initial focus", () => {
    render(
      <Dialog
        open
        size="sm"
        tone="danger"
        closeOnBackdrop
        title="Delete workspace"
        onOpenChange={vi.fn()}
        footer={
          <Button variant="hairline" data-autofocus="true">
            Keep safe
          </Button>
        }
      >
        <p>Permanent action.</p>
      </Dialog>,
    );

    const dialog = screen.getByRole("dialog", { name: "Delete workspace" });
    expect(dialog).toHaveClass("hobiui-dialog--sm", "hobiui-dialog--danger");
    expect(dialog).toHaveAttribute("data-size", "sm");
    expect(dialog).toHaveAttribute("data-tone", "danger");
    expect(dialog).toHaveAttribute("closedby", "any");
    expect(screen.getByRole("button", { name: "Keep safe" })).toHaveFocus();
  });
});
