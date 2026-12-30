export type CompanyStatus =
  | "Active"
  | "Amalgamated"
  | "Strike Off"
  | "Under Liquidation";

export interface Company {
  companyNumber: string;
  name: string;
  oldName: string | null;
  state: string;
  incorporated: string; // YYYY-MM-DD
  status: CompanyStatus;
  paidUpCapitalInr: number;
}

export type MatchField = "cin" | "name" | "old_name" | null;

export type MatchReason =
  | "exact_cin"
  | "cin"
  | "exact_name"
  | "prefix_name"
  | "fuzzy_name"
  | "exact_old_name"
  | "prefix_old_name"
  | "fuzzy_old_name"
  | "browse";

export interface SearchResult {
  company: Company;
  tier: 1 | 2 | 3 | 4 | 5 | 6;
  reason: MatchReason;
  matchedField: MatchField;
  score: number;
  highlightTerms: string[];
}

export interface SearchFilters {
  state: string;
  status: string;
}

export interface QueryMeta {
  raw: string;
  effective: string;
  wasTruncated: boolean;
  isEmpty: boolean;
  isCinLike: boolean;
  isTooShort: boolean;
  hasOnlyBoilerplate: boolean;
  suggestions: string[];
}

export interface SearchOutcome {
  results: SearchResult[];
  unfilteredCount: number;
  unfilteredOldNameCount: number;
  queryMeta: QueryMeta;
  stateCounts: Record<string, number>;
  statusCounts: Record<string, number>;
}
