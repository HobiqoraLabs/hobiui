export type HobiDirection = "ltr" | "rtl";

export type HobiLocale = "en-IN" | "hi-IN" | (string & {});

export interface HobiMessages {
  button: {
    loading: string;
    success: string;
    holdToConfirmHint: string;
    holding: string;
    confirmed: string;
    splitMenuLabel: string;
  };
  copy: {
    label: string;
    copied: string;
    failed: string;
  };
  dialog: {
    closeLabel: string;
  };
  dataTable: {
    emptyMessage: string;
    sortAscending: string;
    sortDescending: string;
    sortClear: string;
    filterPlaceholder: string;
    loadingLabel: string;
  };
  tabs: {
    ariaLabel: string;
  };
  navigation: {
    skipToContent: string;
    openMenu: string;
    closeMenu: string;
    previous: string;
    next: string;
  };
  alert: {
    dismissLabel: string;
  };
  banner: {
    attribution: string;
  };
  breadcrumb: {
    ariaLabel: string;
  };
  fileUpload: {
    chooseFiles: string;
    removeFile: string;
    noFileSelected: string;
    invalidFileType: string;
    fileTooLarge: string;
  };
  formField: {
    optionalLabel: string;
  };
  loading: {
    label: string;
    progressLabel: string;
  };
  link: {
    opensNewTab: string;
  };
  pagination: {
    ariaLabel: string;
    previous: string;
    next: string;
    pageLabel: string;
  };
  siteHeader: {
    primaryNavLabel: string;
  };
  sideNav: {
    ariaLabel: string;
  };
  steps: {
    ariaLabel: string;
  };
  summaryList: {
    changeAction: string;
  };
  toast: {
    regionLabel: string;
    dismissLabel: string;
  };
  locale: {
    switchLanguage: string;
  };
  theme: {
    switchTheme: string;
  };
}

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export type HobiMessagesPatch = DeepPartial<HobiMessages>;

export const DEFAULT_MESSAGES_EN: HobiMessages = {
  button: {
    loading: "Loading...",
    success: "Done",
    holdToConfirmHint: "Hold to confirm",
    holding: "Keep holding...",
    confirmed: "Confirmed",
    splitMenuLabel: "More actions",
  },
  copy: {
    label: "Copy",
    copied: "Copied",
    failed: "Copy failed",
  },
  dialog: {
    closeLabel: "Close dialog",
  },
  dataTable: {
    emptyMessage: "No rows to display.",
    sortAscending: "Sort ascending",
    sortDescending: "Sort descending",
    sortClear: "Clear sort",
    filterPlaceholder: "Filter rows...",
    loadingLabel: "Loading table data...",
  },
  tabs: {
    ariaLabel: "Tabs",
  },
  navigation: {
    skipToContent: "Skip to main content",
    openMenu: "Open navigation menu",
    closeMenu: "Close navigation menu",
    previous: "Previous",
    next: "Next",
  },
  alert: {
    dismissLabel: "Dismiss notice",
  },
  banner: {
    attribution: "Built with Hobiqora Design System",
  },
  breadcrumb: {
    ariaLabel: "Breadcrumb",
  },
  fileUpload: {
    chooseFiles: "Choose file",
    removeFile: "Remove",
    noFileSelected: "No file selected",
    invalidFileType: "Unsupported file format.",
    fileTooLarge: "File exceeds maximum allowed size.",
  },
  formField: {
    optionalLabel: "(optional)",
  },
  loading: {
    label: "Loading...",
    progressLabel: "Progress",
  },
  link: {
    opensNewTab: "Opens in a new tab",
  },
  pagination: {
    ariaLabel: "Pagination",
    previous: "Previous",
    next: "Next",
    pageLabel: "Page",
  },
  siteHeader: {
    primaryNavLabel: "Primary",
  },
  sideNav: {
    ariaLabel: "Section",
  },
  steps: {
    ariaLabel: "Progress",
  },
  summaryList: {
    changeAction: "Change",
  },
  toast: {
    regionLabel: "Notifications",
    dismissLabel: "Dismiss notification",
  },
  locale: {
    switchLanguage: "Switch language",
  },
  theme: {
    switchTheme: "Switch theme",
  },
};

export const DEFAULT_MESSAGES_HI: HobiMessages = {
  button: {
    loading: "लोड हो रहा है...",
    success: "पूर्ण",
    holdToConfirmHint: "पुष्टि के लिए दबाए रखें",
    holding: "दबाए रखें...",
    confirmed: "पुष्ट",
    splitMenuLabel: "अन्य विकल्प",
  },
  copy: {
    label: "कॉपी करें",
    copied: "कॉपी हो गया",
    failed: "कॉपी विफल",
  },
  dialog: {
    closeLabel: "संवाद बंद करें",
  },
  dataTable: {
    emptyMessage: "दिखाने के लिए कोई पंक्ति नहीं है।",
    sortAscending: "बढ़ते क्रम में लगाएं",
    sortDescending: "घटते क्रम में लगाएं",
    sortClear: "क्रम हटाएं",
    filterPlaceholder: "पंक्तियाँ फ़िल्टर करें...",
    loadingLabel: "तालिका डेटा लोड हो रहा है...",
  },
  tabs: {
    ariaLabel: "टैब",
  },
  navigation: {
    skipToContent: "मुख्य सामग्री पर जाएं",
    openMenu: "नेविगेशन मेनू खोलें",
    closeMenu: "नेविगेशन मेनू बंद करें",
    previous: "पिछला",
    next: "अगला",
  },
  alert: {
    dismissLabel: "सूचना बंद करें",
  },
  banner: {
    attribution: "होबिकोरा डिज़ाइन सिस्टम द्वारा निर्मित",
  },
  breadcrumb: {
    ariaLabel: "ब्रेडक्रंब",
  },
  fileUpload: {
    chooseFiles: "फ़ाइल चुनें",
    removeFile: "हटाएं",
    noFileSelected: "कोई फ़ाइल नहीं चुनी गई",
    invalidFileType: "फ़ाइल का प्रकार समर्थित नहीं है।",
    fileTooLarge: "फ़ाइल का आकार अनुमत सीमा से अधिक है।",
  },
  formField: {
    optionalLabel: "(वैकल्पिक)",
  },
  loading: {
    label: "लोड हो रहा है...",
    progressLabel: "प्रगति",
  },
  link: {
    opensNewTab: "नए टैब में खुलता है",
  },
  pagination: {
    ariaLabel: "पृष्ठ संख्या",
    previous: "पिछला",
    next: "अगला",
    pageLabel: "पृष्ठ",
  },
  siteHeader: {
    primaryNavLabel: "मुख्य",
  },
  sideNav: {
    ariaLabel: "अनुभाग",
  },
  steps: {
    ariaLabel: "प्रगति",
  },
  summaryList: {
    changeAction: "बदलें",
  },
  toast: {
    regionLabel: "सूचनाएं",
    dismissLabel: "सूचना बंद करें",
  },
  locale: {
    switchLanguage: "भाषा बदलें",
  },
  theme: {
    switchTheme: "थीम बदलें",
  },
};

const BUILTIN_LOCALES: Record<string, HobiMessages> = {
  en: DEFAULT_MESSAGES_EN,
  hi: DEFAULT_MESSAGES_HI,
};

const RTL_LANGUAGE_SUBTAGS = new Set(["ar", "fa", "he", "ks", "sd", "ur"]);

/** Extract the primary BCP 47 language subtag (e.g. "hi-IN" -> "hi"). */
export function getPrimaryLanguageSubtag(locale: string): string {
  return locale.trim().toLowerCase().split(/[-_]/)[0] || "en";
}

/** Resolve text direction for a locale unless overridden explicitly. */
export function resolveDirection(locale: string, dir: HobiDirection | "auto" = "auto"): HobiDirection {
  if (dir === "ltr" || dir === "rtl") return dir;
  return RTL_LANGUAGE_SUBTAGS.has(getPrimaryLanguageSubtag(locale)) ? "rtl" : "ltr";
}

function mergeMessages(base: HobiMessages, patch?: HobiMessagesPatch): HobiMessages {
  if (!patch) return base;

  return {
    button: { ...base.button, ...patch.button },
    copy: { ...base.copy, ...patch.copy },
    dialog: { ...base.dialog, ...patch.dialog },
    dataTable: { ...base.dataTable, ...patch.dataTable },
    tabs: { ...base.tabs, ...patch.tabs },
    navigation: { ...base.navigation, ...patch.navigation },
    alert: { ...base.alert, ...patch.alert },
    banner: { ...base.banner, ...patch.banner },
    breadcrumb: { ...base.breadcrumb, ...patch.breadcrumb },
    fileUpload: { ...base.fileUpload, ...patch.fileUpload },
    formField: { ...base.formField, ...patch.formField },
    loading: { ...base.loading, ...patch.loading },
    link: { ...base.link, ...patch.link },
    pagination: { ...base.pagination, ...patch.pagination },
    siteHeader: { ...base.siteHeader, ...patch.siteHeader },
    sideNav: { ...base.sideNav, ...patch.sideNav },
    steps: { ...base.steps, ...patch.steps },
    summaryList: { ...base.summaryList, ...patch.summaryList },
    toast: { ...base.toast, ...patch.toast },
    locale: { ...base.locale, ...patch.locale },
    theme: { ...base.theme, ...patch.theme },
  };
}

/** Merge default, built-in, custom-registered, and inline message overrides. */
export function resolveMessages(
  locale: string,
  customLocales?: Record<string, HobiMessagesPatch>,
  inlineMessages?: HobiMessagesPatch,
): HobiMessages {
  const normalized = locale.trim().toLowerCase();
  const baseSubtag = getPrimaryLanguageSubtag(locale);

  let resolved = BUILTIN_LOCALES[baseSubtag] ?? DEFAULT_MESSAGES_EN;

  if (customLocales) {
    const customEntries = Object.entries(customLocales);
    const baseMatch = customEntries.find(([key]) => key.trim().toLowerCase() === baseSubtag)?.[1];
    const exactMatch = customEntries.find(([key]) => key.trim().toLowerCase() === normalized)?.[1];
    resolved = mergeMessages(resolved, baseMatch);
    if (exactMatch && exactMatch !== baseMatch) {
      resolved = mergeMessages(resolved, exactMatch);
    }
  }

  return mergeMessages(resolved, inlineMessages);
}
