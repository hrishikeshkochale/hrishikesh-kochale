const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export type PartialDate = { year: number; month?: number; day?: number };

/** Parses "YYYY", "YYYY-MM" or "YYYY-MM-DD". Returns null for empty or invalid input. */
export function parsePartialDate(value: string | null | undefined): PartialDate | null {
  if (!value) return null;
  const match = /^(\d{4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?/.exec(String(value).trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = match[2] ? Number(match[2]) : undefined;
  const day = match[3] ? Number(match[3]) : undefined;
  if (month !== undefined && (month < 1 || month > 12)) return null;
  return { year, month, day };
}

/** A sortable number: YYYYMMDD with missing parts treated as the start of the period. */
export function sortKey(value: string | null | undefined): number {
  const d = parsePartialDate(value);
  if (!d) return 0;
  return d.year * 10000 + (d.month ?? 1) * 100 + (d.day ?? 1);
}

export function formatPartialDate(value: string | null | undefined, style: 'short' | 'long' = 'short'): string {
  const d = parsePartialDate(value);
  if (!d) return '';
  const months = style === 'long' ? MONTHS_LONG : MONTHS;
  if (d.month && d.day) return `${months[d.month - 1]} ${d.day}, ${d.year}`;
  if (d.month) return `${months[d.month - 1]} ${d.year}`;
  return String(d.year);
}

/** "2022 to 2023", "Aug 2024 to present", "2017". Never uses dashes. */
export function formatRange(start?: string | null, end?: string | null, presentLabel = 'present'): string {
  const s = formatPartialDate(start);
  const e = formatPartialDate(end);
  if (s && e) return s === e ? s : `${s} to ${e}`;
  if (s && !e) return `${s} to ${presentLabel}`;
  return e;
}

export function yearOf(value: string | null | undefined): number | null {
  return parsePartialDate(value)?.year ?? null;
}

export function formatISODate(value: string | null | undefined, style: 'short' | 'long' = 'long'): string {
  return formatPartialDate(value, style);
}
