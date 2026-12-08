export type DocsLang = "en" | "hi";

export interface DocsStrings {
  brandName: string;
  skipToContent: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  openSearch: string;
  closeSearch: string;
  openMenu: string;
  closeMenu: string;
  openOutline: string;
  closeOutline: string;
  onThisPage: string;
  sidebarAriaLabel: string;
  pageSectionsAriaLabel: string;
  mobileNavAriaLabel: string;
  noPagesMatch: (query: string) => string;
  previousChapter: string;
  nextChapter: string;
  chapterNavAriaLabel: string;
  startOfDocs: string;
  moreChaptersSoon: string;
  languageSwitchLabel: string;
  versionSelectorLabel: string;
  versionCurrentBadge: string;
  versionPackagesHeading: string;
  versionMigrationGuide: string;
  versionReleaseNotes: string;
  fallbackNoticeTitle: string;
  fallbackNoticeBody: string;
  iconCatalog: {
    searchPlaceholder: string;
    searchAriaLabel: string;
    countLabel: (count: number) => string;
    emptyMessage: (query: string) => string;
    copyTitle: string;
    copyAriaLabel: (name: string, copied: boolean) => string;
    copiedStatus: (name: string) => string;
    copyFailed: string;
    categories: {
      "Core UI": string;
      Navigation: string;
      Forms: string;
      Feedback: string;
      Institutional: string;
    };
  };
}

export const docsStrings: Record<DocsLang, DocsStrings> = {
  en: {
    brandName: "Hobi UI",
    skipToContent: "Skip to main content",
    searchPlaceholder: "Search documentation...",
    searchAriaLabel: "Search documentation",
    openSearch: "Search documentation",
    closeSearch: "Close search",
    openMenu: "Open navigation menu",
    closeMenu: "Close navigation menu",
    openOutline: "Open on this page panel",
    closeOutline: "Close on this page panel",
    onThisPage: "On this page",
    sidebarAriaLabel: "Documentation",
    pageSectionsAriaLabel: "Page sections",
    mobileNavAriaLabel: "Documentation navigation",
    noPagesMatch: (query) => `No pages match “${query}”.`,
    previousChapter: "Previous chapter",
    nextChapter: "Next chapter",
    chapterNavAriaLabel: "Chapter navigation",
    startOfDocs: "Start of documentation",
    moreChaptersSoon: "More chapters coming soon",
    languageSwitchLabel: "Switch documentation language",
    versionSelectorLabel: "Hobi UI versions and packages",
    versionCurrentBadge: "Current",
    versionPackagesHeading: "Workspace packages",
    versionMigrationGuide: "Migration guide",
    versionReleaseNotes: "All releases on GitHub",
    fallbackNoticeTitle: "English content",
    fallbackNoticeBody: "This page is currently shown in English while the Hindi translation is being prepared.",
    iconCatalog: {
      searchPlaceholder: "Search icons...",
      searchAriaLabel: "Search icons",
      countLabel: (count) => `${count} icons`,
      emptyMessage: (query) => `No icons match “${query}”.`,
      copyTitle: "Copy import and JSX",
      copyAriaLabel: (name, copied) => (copied ? `${name} copied` : `Copy ${name} example`),
      copiedStatus: (name) => `${name} example copied.`,
      copyFailed: "Copy failed. Check clipboard permissions and try again.",
      categories: {
        "Core UI": "Core UI",
        Navigation: "Navigation",
        Forms: "Forms",
        Feedback: "Feedback",
        Institutional: "Institutional",
      },
    },
  },
  hi: {
    brandName: "Hobi UI",
    skipToContent: "मुख्य सामग्री पर जाएं",
    searchPlaceholder: "दस्तावेज़ खोजें...",
    searchAriaLabel: "दस्तावेज़ खोजें",
    openSearch: "दस्तावेज़ खोजें",
    closeSearch: "खोज बंद करें",
    openMenu: "नेविगेशन मेनू खोलें",
    closeMenu: "नेविगेशन मेनू बंद करें",
    openOutline: "इस पृष्ठ की सूची खोलें",
    closeOutline: "इस पृष्ठ की सूची बंद करें",
    onThisPage: "इस पृष्ठ पर",
    sidebarAriaLabel: "दस्तावेज़",
    pageSectionsAriaLabel: "पृष्ठ के भाग",
    mobileNavAriaLabel: "दस्तावेज़ नेविगेशन",
    noPagesMatch: (query) => `“${query}” से मेल खाने वाला कोई पृष्ठ नहीं मिला।`,
    previousChapter: "पिछला अध्याय",
    nextChapter: "अगला अध्याय",
    chapterNavAriaLabel: "अध्याय नेविगेशन",
    startOfDocs: "दस्तावेज़ की शुरुआत",
    moreChaptersSoon: "अन्य अध्याय जल्द जोड़े जाएंगे",
    languageSwitchLabel: "दस्तावेज़ की भाषा बदलें",
    versionSelectorLabel: "Hobi UI संस्करण और पैकेज",
    versionCurrentBadge: "वर्तमान",
    versionPackagesHeading: "वर्कस्पेस पैकेज",
    versionMigrationGuide: "माइग्रेशन गाइड",
    versionReleaseNotes: "GitHub पर सभी रिलीज़ देखें",
    fallbackNoticeTitle: "अंग्रेज़ी सामग्री",
    fallbackNoticeBody: "यह पृष्ठ अभी अंग्रेज़ी में दिखाया जा रहा है; इसका हिन्दी अनुवाद जल्द जोड़ा जाएगा।",
    iconCatalog: {
      searchPlaceholder: "आइकन खोजें...",
      searchAriaLabel: "आइकन खोजें",
      countLabel: (count) => `${count} आइकन`,
      emptyMessage: (query) => `“${query}” से मेल खाने वाला कोई आइकन नहीं मिला।`,
      copyTitle: "इम्पोर्ट और JSX कॉपी करें",
      copyAriaLabel: (name, copied) => (copied ? `${name} कॉपी हो गया` : `${name} उदाहरण कॉपी करें`),
      copiedStatus: (name) => `${name} उदाहरण कॉपी हो गया।`,
      copyFailed: "कॉपी करने में समस्या आई। क्लिपबोर्ड अनुमति जांचकर फिर प्रयास करें।",
      categories: {
        "Core UI": "मुख्य यूआई (Core UI)",
        Navigation: "नेविगेशन",
        Forms: "फ़ॉर्म",
        Feedback: "स्थिति व संदेश",
        Institutional: "भारतीय व संस्थागत",
      },
    },
  },
};

export function getInitialDocsLang(): DocsLang {
  if (typeof window === "undefined") return "en";
  const param = new URLSearchParams(window.location.search).get("lang")?.toLowerCase();
  if (param === "hi" || param === "hi-in") return "hi";
  if (param === "en" || param === "en-in") return "en";

  try {
    const stored = window.localStorage.getItem("hobiui-docs-lang");
    if (stored === "hi" || stored === "en") return stored;
  } catch {
    // Ignore storage access errors when sandboxed.
  }

  return "en";
}
