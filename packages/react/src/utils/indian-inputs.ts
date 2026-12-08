const INDIAN_MOBILE_PATTERN = /^[6-9][0-9]{9}$/;
const INDIAN_PIN_CODE_PATTERN = /^[1-9][0-9]{5}$/;

/** Normalize an Indian mobile input to up to 10 local digits where applicable. */
export function normalizeIndianMobile(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

/** Validate a 10-digit Indian mobile number starting with 6-9. */
export function isValidIndianMobile(value: string): boolean {
  return INDIAN_MOBILE_PATTERN.test(normalizeIndianMobile(value));
}

/** Format a valid 10-digit Indian mobile number as "+91 98765 43210" or "98765 43210". */
export function formatIndianMobile(
  value: string,
  { withCountryCode = true }: { withCountryCode?: boolean } = {},
): string {
  const normalized = normalizeIndianMobile(value);
  if (!INDIAN_MOBILE_PATTERN.test(normalized)) return value.trim();

  const local = `${normalized.slice(0, 5)} ${normalized.slice(5)}`;
  return withCountryCode ? `+91 ${local}` : local;
}

/** Validate a 6-digit Indian Postal Index Number (PIN code). */
export function isValidIndianPinCode(value: string): boolean {
  return INDIAN_PIN_CODE_PATTERN.test(value.trim());
}
