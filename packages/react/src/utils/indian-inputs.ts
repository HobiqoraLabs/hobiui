const INDIAN_MOBILE_PATTERN = /^[6-9][0-9]{9}$/;
const INDIAN_PIN_CODE_PATTERN = /^[1-9][0-9]{5}$/;
const INDIAN_PAN_PATTERN = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
const INDIAN_IFSC_PATTERN = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const INDIAN_AADHAAR_PATTERN = /^[2-9][0-9]{11}$/;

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

/** Validate a 10-character Indian PAN (Permanent Account Number), e.g. ABCDE1234F. */
export function isValidIndianPan(value: string): boolean {
  return INDIAN_PAN_PATTERN.test(value.trim().toUpperCase());
}

/** Validate an 11-character Indian IFSC bank branch code, e.g. SBIN0000691. */
export function isValidIndianIfsc(value: string): boolean {
  return INDIAN_IFSC_PATTERN.test(value.trim().toUpperCase());
}

/** Validate a 12-digit Aadhaar format (cannot start with 0 or 1). */
export function isValidIndianAadhaar(value: string): boolean {
  const digits = value.replace(/\s+/g, "");
  return INDIAN_AADHAAR_PATTERN.test(digits);
}

/** Format a 12-digit Aadhaar number in groups of 4 (`XXXX XXXX XXXX`), optionally masking the first 8 digits. */
export function formatIndianAadhaar(
  value: string,
  { masked = false }: { masked?: boolean } = {},
): string {
  const digits = value.replace(/\D/g, "");
  if (!INDIAN_AADHAAR_PATTERN.test(digits)) return value.trim();
  if (masked) return `XXXX XXXX ${digits.slice(8)}`;
  return `${digits.slice(0, 4)} ${digits.slice(4, 8)} ${digits.slice(8)}`;
}
