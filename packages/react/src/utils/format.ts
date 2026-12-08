export interface FormatINROptions {
  locale?: string;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  showSymbol?: boolean;
}

export interface FormatIndianNumberOptions extends Intl.NumberFormatOptions {
  locale?: string;
}

export interface FormatIndianDateOptions extends Intl.DateTimeFormatOptions {
  locale?: string;
}

/** Format a numeric amount using Indian lakh/crore grouping and optional INR symbol. */
export function formatINR(
  amount: number,
  {
    locale = "en-IN",
    minimumFractionDigits,
    maximumFractionDigits,
    showSymbol = true,
  }: FormatINROptions = {},
): string {
  if (!Number.isFinite(amount)) return "";

  return new Intl.NumberFormat(locale, {
    style: showSymbol ? "currency" : "decimal",
    currency: "INR",
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(amount);
}

/** Format a number with Indian numbering system grouping (e.g. 12,34,567). */
export function formatIndianNumber(
  value: number,
  { locale = "en-IN", ...options }: FormatIndianNumberOptions = {},
): string {
  if (!Number.isFinite(value)) return "";
  return new Intl.NumberFormat(locale, options).format(value);
}

/** Format a date using Indian regional conventions (defaults to DD/MM/YYYY for numeric display). */
export function formatIndianDate(
  date: Date | number | string,
  { locale = "en-IN", ...options }: FormatIndianDateOptions = {},
): string {
  const parsed = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(parsed.getTime())) return "";

  const hasDatePartOption = Boolean(
    options.dateStyle
    ?? options.timeStyle
    ?? options.year
    ?? options.month
    ?? options.day
    ?? options.weekday
    ?? options.hour
    ?? options.minute
    ?? options.second,
  );

  const formatOptions: Intl.DateTimeFormatOptions = hasDatePartOption
    ? options
    : { day: "2-digit", month: "2-digit", year: "numeric", ...options };

  return new Intl.DateTimeFormat(locale, formatOptions).format(parsed);
}
