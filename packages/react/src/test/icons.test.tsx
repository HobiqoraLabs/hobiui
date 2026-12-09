import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import * as AllIcons from "../../../icons/src";
import {
  AgricultureIcon,
  AshokaChakraIcon,
  CitizenServicesIcon,
  DigitalPaymentIcon,
  DocumentVerifiedIcon,
  HeritageIcon,
  IndiaGateIcon,
  InstitutionIcon,
  LanguageIndicIcon,
  LotusIcon,
  NamasteIcon,
  RupeeIcon,
} from "../../../icons/src";

const INSTITUTIONAL_ICONS = [
  ["AgricultureIcon", AgricultureIcon],
  ["AshokaChakraIcon", AshokaChakraIcon],
  ["CitizenServicesIcon", CitizenServicesIcon],
  ["DigitalPaymentIcon", DigitalPaymentIcon],
  ["DocumentVerifiedIcon", DocumentVerifiedIcon],
  ["HeritageIcon", HeritageIcon],
  ["IndiaGateIcon", IndiaGateIcon],
  ["InstitutionIcon", InstitutionIcon],
  ["LanguageIndicIcon", LanguageIndicIcon],
  ["LotusIcon", LotusIcon],
  ["NamasteIcon", NamasteIcon],
  ["RupeeIcon", RupeeIcon],
] as const;

describe("Icon system", () => {
  it("renders all 12 institutional icons as decorative by default on a 24x24 grid", () => {
    const { container } = render(
      <div>
        {INSTITUTIONAL_ICONS.map(([name, Icon]) => (
          <Icon key={name} size={20} />
        ))}
      </div>,
    );

    const svgs = container.querySelectorAll("svg");
    expect(svgs).toHaveLength(12);
    for (const svg of svgs) {
      expect(svg).toHaveAttribute("viewBox", "0 0 24 24");
      expect(svg).toHaveAttribute("aria-hidden", "true");
      expect(svg).toHaveAttribute("stroke", "currentColor");
      expect(svg).toHaveAttribute("stroke-width", "1.75");
      expect(svg).toHaveAttribute("stroke-linecap", "square");
    }
  });

  it("renders every exported icon with consistent v1 stroke and a11y defaults", () => {
    const iconEntries = Object.entries(AllIcons).filter(
      ([name, value]) => name.endsWith("Icon") && typeof value === "function",
    ) as Array<[string, React.ComponentType<AllIcons.IconProps>]>;

    expect(iconEntries.length).toBeGreaterThanOrEqual(55);

    const { container } = render(
      <div>
        {iconEntries.map(([name, Icon]) => (
          <Icon key={name} size={16} />
        ))}
      </div>,
    );

    const svgs = container.querySelectorAll("svg");
    expect(svgs).toHaveLength(iconEntries.length);
    for (const svg of svgs) {
      expect(svg).toHaveAttribute("viewBox", "0 0 24 24");
      expect(svg).toHaveAttribute("width", "16");
      expect(svg).toHaveAttribute("height", "16");
      expect(svg).toHaveAttribute("aria-hidden", "true");
      expect(svg).toHaveAttribute("stroke-width", "1.75");
      expect(svg).toHaveAttribute("stroke-linecap", "square");
    }
  });

  it("exposes accessible img semantics without aria-hidden when a title is provided", () => {
    render(<RupeeIcon title="Indian Rupee" />);
    const img = screen.getByRole("img", { name: "Indian Rupee" });
    expect(img).toBeInTheDocument();
    expect(img).not.toHaveAttribute("aria-hidden");
  });
});
