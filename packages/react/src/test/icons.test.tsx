import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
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

describe("Indian and institutional icons", () => {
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
    }
  });

  it("exposes accessible img semantics when a title is provided", () => {
    render(<RupeeIcon title="Indian Rupee" />);
    expect(screen.getByRole("img", { name: "Indian Rupee" })).toBeInTheDocument();
  });
});
