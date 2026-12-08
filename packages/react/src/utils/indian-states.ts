import { getPrimaryLanguageSubtag } from "../components/provider/messages";

export interface IndianStateOrUT {
  code: string;
  name: string;
  nameHi: string;
  type: "state" | "ut";
}

export const INDIAN_STATES_AND_UTS: readonly IndianStateOrUT[] = [
  { code: "AN", name: "Andaman and Nicobar Islands", nameHi: "अंडमान और निकोबार द्वीप समूह", type: "ut" },
  { code: "AP", name: "Andhra Pradesh", nameHi: "आंध्र प्रदेश", type: "state" },
  { code: "AR", name: "Arunachal Pradesh", nameHi: "अरुणाचल प्रदेश", type: "state" },
  { code: "AS", name: "Assam", nameHi: "असम", type: "state" },
  { code: "BR", name: "Bihar", nameHi: "बिहार", type: "state" },
  { code: "CH", name: "Chandigarh", nameHi: "चंडीगढ़", type: "ut" },
  { code: "CG", name: "Chhattisgarh", nameHi: "छत्तीसगढ़", type: "state" },
  { code: "DN", name: "Dadra and Nagar Haveli and Daman and Diu", nameHi: "दादरा और नगर हवेली और दमन और दीव", type: "ut" },
  { code: "DL", name: "Delhi", nameHi: "दिल्ली", type: "ut" },
  { code: "GA", name: "Goa", nameHi: "गोवा", type: "state" },
  { code: "GJ", name: "Gujarat", nameHi: "गुजरात", type: "state" },
  { code: "HR", name: "Haryana", nameHi: "हरियाणा", type: "state" },
  { code: "HP", name: "Himachal Pradesh", nameHi: "हिमाचल प्रदेश", type: "state" },
  { code: "JK", name: "Jammu and Kashmir", nameHi: "जम्मू और कश्मीर", type: "ut" },
  { code: "JH", name: "Jharkhand", nameHi: "झारखंड", type: "state" },
  { code: "KA", name: "Karnataka", nameHi: "कर्नाटक", type: "state" },
  { code: "KL", name: "Kerala", nameHi: "केरल", type: "state" },
  { code: "LA", name: "Ladakh", nameHi: "लद्दाख", type: "ut" },
  { code: "LD", name: "Lakshadweep", nameHi: "लक्षद्वीप", type: "ut" },
  { code: "MP", name: "Madhya Pradesh", nameHi: "मध्य प्रदेश", type: "state" },
  { code: "MH", name: "Maharashtra", nameHi: "महाराष्ट्र", type: "state" },
  { code: "MN", name: "Manipur", nameHi: "मणिपुर", type: "state" },
  { code: "ML", name: "Meghalaya", nameHi: "मेघालय", type: "state" },
  { code: "MZ", name: "Mizoram", nameHi: "मिज़ोरम", type: "state" },
  { code: "NL", name: "Nagaland", nameHi: "नागालैंड", type: "state" },
  { code: "OD", name: "Odisha", nameHi: "ओडिशा", type: "state" },
  { code: "PY", name: "Puducherry", nameHi: "पुदुचेरी", type: "ut" },
  { code: "PB", name: "Punjab", nameHi: "पंजाब", type: "state" },
  { code: "RJ", name: "Rajasthan", nameHi: "राजस्थान", type: "state" },
  { code: "SK", name: "Sikkim", nameHi: "सिक्किम", type: "state" },
  { code: "TN", name: "Tamil Nadu", nameHi: "तमिलनाडु", type: "state" },
  { code: "TS", name: "Telangana", nameHi: "तेलंगाना", type: "state" },
  { code: "TR", name: "Tripura", nameHi: "त्रिपुरा", type: "state" },
  { code: "UP", name: "Uttar Pradesh", nameHi: "उत्तर प्रदेश", type: "state" },
  { code: "UK", name: "Uttarakhand", nameHi: "उत्तराखंड", type: "state" },
  { code: "WB", name: "West Bengal", nameHi: "पश्चिम बंगाल", type: "state" },
];

/** Look up an Indian state or union territory name in English or Hindi by code. */
export function getIndianRegionName(code: string, locale = "en-IN"): string | undefined {
  const normalizedCode = code.trim().toUpperCase();
  const match = INDIAN_STATES_AND_UTS.find((region) => region.code === normalizedCode);
  if (!match) return undefined;

  return getPrimaryLanguageSubtag(locale) === "hi" ? match.nameHi : match.name;
}
