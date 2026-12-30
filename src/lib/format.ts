const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/**
 * Formats an ISO YYYY-MM-DD date deterministically without timezone shifts.
 */
export function formatDate(isoDate: string): string {
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const [year, monthStr, dayStr] = parts;
  const monthIdx = Number(monthStr) - 1;
  const day = Number(dayStr);
  const month = MONTHS[monthIdx];
  if (!month || !Number.isInteger(day) || day < 1 || day > 31) {
    return isoDate;
  }
  return `${day} ${month} ${year}`;
}

export function formatYear(isoDate: string): string {
  return isoDate.slice(0, 4);
}

/**
 * Compact Indian numbering format for paid-up capital (Cr / L).
 */
export function formatCapitalShort(amountInr: number): string {
  if (amountInr >= 10_000_000) {
    const cr = amountInr / 10_000_000;
    return `₹${Number(cr.toFixed(2))} Cr`;
  }
  if (amountInr >= 100_000) {
    const lakhs = amountInr / 100_000;
    return `₹${Number(lakhs.toFixed(2))} L`;
  }
  return inrFormatter.format(amountInr);
}

export function formatCapitalFull(amountInr: number): string {
  return inrFormatter.format(amountInr);
}

export interface CinBreakdown {
  listingStatus: string;
  nicCode: string;
  stateCode: string;
  incorporationYear: string;
  companyType: string;
  registrationNumber: string;
}

const CIN_REGEX = /^([LU])(\d{5})([A-Z]{2})(\d{4})([A-Z]{3})(\d{6})$/;

/**
 * Decodes factual structural segments from a standard 21-char Indian CIN.
 */
export function parseCinBreakdown(cin: string): CinBreakdown | null {
  const match = CIN_REGEX.exec(cin.trim().toUpperCase());
  if (!match) return null;
  const [, listing, nicCode, stateCode, incorporationYear, typeCode, seq] =
    match;
  const companyType =
    typeCode === "PTC"
      ? "Private Limited (PTC)"
      : typeCode === "PLC"
        ? "Public Limited (PLC)"
        : typeCode;
  return {
    listingStatus: listing === "U" ? "Unlisted (U)" : "Listed (L)",
    nicCode,
    stateCode,
    incorporationYear,
    companyType,
    registrationNumber: seq,
  };
}
