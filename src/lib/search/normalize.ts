export const MAX_QUERY_LENGTH = 120;
export const MAX_FUZZY_QUERY_LENGTH = 60;

const LEGAL_SUFFIX_RE = /\s+(?:private limited|limited|private)$/;
const LEADING_HONORIFIC_RE = /^(?:m\s+s|ms|the)\s+/;

/**
 * Normalizes display names and user queries into a clean lowercase form:
 * - folds '&' to 'and'
 * - strips punctuation including parentheses around '(India)'
 * - collapses repeated whitespace
 */
export function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[()[\]{}.,\-_/'"+:;!?\\|@#$%^*~`<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Canonicalizes common Indian legal suffix abbreviations without mutating
 * the original display string.
 */
export function canonicalizeLegalSuffix(normalized: string): string {
  return normalized
    .replace(/\bpvt\s+ltd\b/g, "private limited")
    .replace(/\bpvt\b/g, "private")
    .replace(/\bltd\b/g, "limited")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Produces the full normalized form used for exact-precision checks
 * (preserves 'India', 'Private Limited', 'Limited').
 */
export function normalizeFull(raw: string): string {
  return canonicalizeLegalSuffix(normalizeText(raw));
}

/**
 * Strips trailing legal suffixes and optional 'india' token so fuzzy matching
 * focuses on the distinguishing brand and sector words.
 */
export function normalizeCore(raw: string): string {
  const full = normalizeFull(raw).replace(LEADING_HONORIFIC_RE, "");
  const withoutSuffix = full.replace(LEGAL_SUFFIX_RE, "").trim();
  const withoutIndia = withoutSuffix
    .replace(/\bindia\b/g, " ")
    .replace(/\s+and\s+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return withoutIndia;
}

/**
 * Normalizes a CIN / company number query by stripping separators and uppercasing.
 */
export function normalizeCin(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
}

/**
 * Only activate CIN matching when the query actually looks like an identifier
 * (prevents digit/letter noise from polluting plain company name searches).
 */
export function isCinLikeQuery(cinNorm: string): boolean {
  if (cinNorm.length < 3) return false;
  if (/\d/.test(cinNorm)) return true;
  // Pure-alpha fragments of a CIN such as "ULPTC" or "MHPTC"
  return cinNorm.length >= 5 && /[UL][A-Z]{2}(PTC|PLC)/.test(cinNorm);
}

/**
 * Folds common lookalike letters into digits ONLY for positional CIN fallback
 * checks (e.g. "1O0411" -> "100411", "PTC1I2" -> "PTC112").
 */
export function foldCinConfusables(value: string): string {
  return value.replace(/O/g, "0").replace(/[IL]/g, "1");
}

/**
 * Computes Damerau-Levenshtein distance (adjacent transpositions count as 1)
 * with an early exit once every cell in a row exceeds maxDistance.
 */
export function damerauLevenshtein(
  a: string,
  b: string,
  maxDistance = 3
): number {
  const lenA = a.length;
  const lenB = b.length;
  if (Math.abs(lenA - lenB) > maxDistance) return maxDistance + 1;
  if (lenA === 0) return lenB;
  if (lenB === 0) return lenA;

  const dp: number[][] = Array.from({ length: lenA + 1 }, () =>
    new Array<number>(lenB + 1).fill(0)
  );

  for (let i = 0; i <= lenA; i++) dp[i][0] = i;
  for (let j = 0; j <= lenB; j++) dp[0][j] = j;

  for (let i = 1; i <= lenA; i++) {
    let rowMin = dp[i][0];
    for (let j = 1; j <= lenB; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDistance) return maxDistance + 1;
  }

  return dp[lenA][lenB];
}

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Extracts safe highlight tokens from a raw query (capped and de-duplicated).
 */
export function extractHighlightTokens(raw: string): string[] {
  const norm = normalizeText(raw);
  if (!norm) return [];
  const rawTokens = norm.split(" ").filter((t) => t.length >= 2);
  const expanded: string[] = [];
  for (const token of rawTokens) {
    expanded.push(token);
    if (token === "pvt") expanded.push("private");
    if (token === "ltd") expanded.push("limited");
  }
  return Array.from(new Set(expanded)).slice(0, 8);
}

/**
 * Detects whether a query consists solely of legal boilerplate words
 * (e.g. "Private Limited", "Pvt Ltd", "Limited", "India").
 */
export function isBoilerplateOnlyQuery(normalizedFull: string): boolean {
  if (!normalizedFull) return false;
  const BOILERPLATE = new Set(["private", "limited", "india", "pvt", "ltd"]);
  return normalizedFull
    .split(" ")
    .every((token) => BOILERPLATE.has(token));
}
