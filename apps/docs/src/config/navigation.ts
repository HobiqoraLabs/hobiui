import type { ComponentType } from "react";
import type { IconProps } from "@hobiui/icons";
import {
  AccessibilityIcon,
  AshokaChakraIcon,
  BoltIcon,
  BoxIcon,
  ButtonIcon,
  CheckboxIcon,
  CitizenServicesIcon,
  DialogIcon,
  DocumentVerifiedIcon,
  FolderIcon,
  GlobeIcon,
  GridIcon,
  HomeIcon,
  ImageIcon,
  InfoIcon,
  InputIcon,
  InstitutionIcon,
  LayersIcon,
  LoadingIcon,
  LotusIcon,
  PackageIcon,
  PaletteIcon,
  RadioIcon,
  RefreshIcon,
  SelectIcon,
  SuccessIcon,
  SwitchIcon,
  TableIcon,
  TabsIcon,
  TagsIcon,
  TooltipIcon,
  TypeIcon,
  WarningIcon,
} from "@hobiui/icons";
import type { DocsLang } from "./i18n";

export interface NavigationItem {
  id: string;
  label: string;
  labelHi: string;
  icon: ComponentType<IconProps>;
}

export interface NavigationSection {
  id: string;
  title: string;
  titleHi: string;
  items: NavigationItem[];
}

/**
 * Add documentation pages here. The sidebar renders every section and item
 * from this map, so new entries appear automatically without layout changes.
 */
export const navigationSections: NavigationSection[] = [
  {
    id: "getting-started",
    title: "Getting Started",
    titleHi: "शुरुआत करें",
    items: [
      { id: "introduction", label: "Introduction", labelHi: "परिचय", icon: HomeIcon },
      { id: "installation", label: "Installation", labelHi: "इंस्टॉलेशन", icon: PackageIcon },
      { id: "quick-start", label: "Quick start", labelHi: "त्वरित शुरुआत", icon: BoltIcon },
      { id: "project-structure", label: "Project structure", labelHi: "प्रोजेक्ट संरचना", icon: FolderIcon },
      { id: "migration-guide", label: "Migration guide", labelHi: "माइग्रेशन गाइड", icon: RefreshIcon },
    ],
  },
  {
    id: "foundations",
    title: "Foundations",
    titleHi: "आधारभूत सिद्धांत",
    items: [
      { id: "hobiqora-ecosystem", label: "Hobiqora ecosystem", labelHi: "होबिकोरा इकोसिस्टम", icon: AshokaChakraIcon },
      { id: "design-tokens", label: "Design tokens", labelHi: "डिज़ाइन टोकन", icon: LayersIcon },
      { id: "colors", label: "Colors", labelHi: "रंग प्रणाली", icon: PaletteIcon },
      { id: "typography", label: "Typography", labelHi: "टाइपोग्राफी", icon: TypeIcon },
      { id: "spacing-and-layout", label: "Spacing and layout", labelHi: "स्पेसिंग और लेआउट", icon: GridIcon },
      { id: "icons", label: "Icons", labelHi: "आइकन", icon: ImageIcon },
      { id: "theming", label: "Theming", labelHi: "थीमिंग", icon: InfoIcon },
      { id: "accessibility", label: "Accessibility", labelHi: "सुलभता (Accessibility)", icon: AccessibilityIcon },
      { id: "localization", label: "Localization", labelHi: "स्थानीयकरण व हिन्दी", icon: GlobeIcon },
    ],
  },
  {
    id: "ecosystem-shell",
    title: "Ecosystem & Shell",
    titleHi: "इकोसिस्टम व शेल",
    items: [
      { id: "hobi-provider", label: "HobiProvider", labelHi: "HobiProvider (भाषा)", icon: GlobeIcon },
      { id: "hobi-banner", label: "HobiBanner", labelHi: "HobiBanner (पहचान पट्टी)", icon: InstitutionIcon },
      { id: "site-shell", label: "SiteHeader & Footer", labelHi: "SiteHeader व Footer", icon: GridIcon },
      { id: "brand-marks", label: "Brand marks & pixels", labelHi: "ब्रांड चिह्न व पिक्सेल", icon: LotusIcon },
      { id: "side-nav", label: "SideNav & Link", labelHi: "SideNav व Link", icon: FolderIcon },
    ],
  },
  {
    id: "components",
    title: "Components",
    titleHi: "कॉम्पोनेंट्स",
    items: [
      { id: "button", label: "Button", labelHi: "बटन (Button)", icon: ButtonIcon },
      { id: "input", label: "Input", labelHi: "इनपुट (Input)", icon: InputIcon },
      { id: "form-field", label: "FormField & Textarea", labelHi: "FormField व Textarea", icon: DocumentVerifiedIcon },
      { id: "select", label: "Select", labelHi: "सेलेक्ट (Select)", icon: SelectIcon },
      { id: "checkbox", label: "Checkbox", labelHi: "चेकबॉक्स (Checkbox)", icon: CheckboxIcon },
      { id: "radio", label: "Radio", labelHi: "रेडियो (Radio)", icon: RadioIcon },
      { id: "switch", label: "Switch", labelHi: "स्विच (Switch)", icon: SwitchIcon },
      { id: "file-upload", label: "FileUpload", labelHi: "FileUpload (फ़ाइल)", icon: PackageIcon },
      { id: "alert", label: "Alert", labelHi: "Alert (सूचना)", icon: WarningIcon },
      { id: "toast", label: "Toast", labelHi: "Toast (लाइव सूचना)", icon: SuccessIcon },
      { id: "card", label: "Card & Badge", labelHi: "Card व Badge", icon: BoxIcon },
      { id: "accordion", label: "Accordion", labelHi: "Accordion (अकॉर्डियन)", icon: LayersIcon },
      { id: "summary-list", label: "SummaryList", labelHi: "SummaryList (सारांश)", icon: CitizenServicesIcon },
      { id: "breadcrumb", label: "Breadcrumb", labelHi: "Breadcrumb (ब्रेडक्रंब)", icon: TagsIcon },
      { id: "pagination", label: "Pagination", labelHi: "Pagination (पृष्ठ संख्या)", icon: RefreshIcon },
      { id: "steps", label: "Steps", labelHi: "Steps (प्रगति चरण)", icon: BoltIcon },
      { id: "dialog", label: "Dialog", labelHi: "डायलॉग (Dialog)", icon: DialogIcon },
      { id: "tabs", label: "Tabs", labelHi: "टैब्स (Tabs)", icon: TabsIcon },
      { id: "tooltip", label: "Tooltip", labelHi: "टूलटिप (Tooltip)", icon: TooltipIcon },
      { id: "data-table", label: "Data table", labelHi: "डेटा टेबल (DataTable)", icon: TableIcon },
      { id: "loading", label: "Spinner & Skeleton", labelHi: "Spinner व Skeleton", icon: LoadingIcon },
    ],
  },
];

export function getNavigationLabel(item: NavigationItem, lang: DocsLang): string {
  return lang === "hi" ? item.labelHi : item.label;
}

export function getSectionTitle(section: NavigationSection, lang: DocsLang): string {
  return lang === "hi" ? section.titleHi : section.title;
}
