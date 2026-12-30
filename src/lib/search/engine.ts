import Fuse from "fuse.js";
import type {
  Company,
  MatchField,
  MatchReason,
  SearchFilters,
  SearchOutcome,
  SearchResult,
} from "@/types/company";
import {
  damerauLevenshtein,
  extractHighlightTokens,
  foldCinConfusables,
  isBoilerplateOnlyQuery,
  isCinLikeQuery,
  MAX_FUZZY_QUERY_LENGTH,
  MAX_QUERY_LENGTH,
  normalizeCin,
  normalizeCore,
  normalizeFull,
  normalizeText,
} from "./normalize.ts";

interface IndexedCompany {
  company: Company;
  cinNorm: string;
  cinFolded: string;
  rawNameLower: string;
  nameFull: string;
  nameCore: string;
  nameTokens: string[];
  oldNameFull: string;
  oldNameCore: string;
  oldNameTokens: string[];
}

interface InternalMatch {
  doc: IndexedCompany;
  tier: 1 | 2 | 3 | 4 | 5 | 6;
  subRank: number;
  precisionPenalty: number;
  score: number;
  reason: MatchReason;
  matchedField: MatchField;
}

export interface SearchEngine {
  search: (rawQuery: string, filters: SearchFilters) => SearchOutcome;
}

function defaultSortComparator(a: Company, b: Company): number {
  // Active companies surface first as a tie-breaker only (never hides non-Active).
  const aActive = a.status === "Active" ? 0 : 1;
  const bActive = b.status === "Active" ? 0 : 1;
  if (aActive !== bActive) return aActive - bActive;

  const nameCmp = a.name.localeCompare(b.name);
  if (nameCmp !== 0) return nameCmp;

  // Newer incorporation date first for identical names
  const dateCmp = b.incorporated.localeCompare(a.incorporated);
  if (dateCmp !== 0) return dateCmp;

  return a.companyNumber.localeCompare(b.companyNumber);
}

function allTokensMatchPrefixOrSubstring(
  queryTokens: string[],
  targetTokens: string[],
  targetText: string
): boolean {
  if (queryTokens.length === 0 || !targetText) return false;
  return queryTokens.every(
    (qt) =>
      targetTokens.some((tt) => tt.startsWith(qt)) ||
      (qt.length >= 3 && targetText.includes(qt))
  );
}

function compareMatches(a: InternalMatch, b: InternalMatch): number {
  if (a.tier !== b.tier) return a.tier - b.tier;
  if (a.subRank !== b.subRank) return a.subRank - b.subRank;
  if (a.precisionPenalty !== b.precisionPenalty) {
    return a.precisionPenalty - b.precisionPenalty;
  }
  if (Math.abs(a.score - b.score) > 1e-6) return a.score - b.score;
  return defaultSortComparator(a.doc.company, b.doc.company);
}

function upsertBest(
  map: Map<string, InternalMatch>,
  candidate: InternalMatch
): void {
  const existing = map.get(candidate.doc.company.companyNumber);
  if (!existing || compareMatches(candidate, existing) < 0) {
    map.set(candidate.doc.company.companyNumber, candidate);
  }
}

export function createSearchEngine(companies: Company[]): SearchEngine {
  const docs: IndexedCompany[] = companies.map((company) => {
    const cinNorm = normalizeCin(company.companyNumber);
    const nameFull = normalizeFull(company.name);
    const nameCore = normalizeCore(company.name);
    const oldNameFull = company.oldName ? normalizeFull(company.oldName) : "";
    const oldNameCore = company.oldName ? normalizeCore(company.oldName) : "";

    return {
      company,
      cinNorm,
      cinFolded: foldCinConfusables(cinNorm),
      rawNameLower: company.name.toLowerCase(),
      nameFull,
      nameCore,
      nameTokens: nameFull.split(" ").filter(Boolean),
      oldNameFull,
      oldNameCore,
      oldNameTokens: oldNameFull ? oldNameFull.split(" ").filter(Boolean) : [],
    };
  });

  const oldNameDocs = docs.filter((d) => d.oldNameCore.length > 0);

  // Separate Fuse instances keep current-name vs former-name attribution exact
  // and prevent boilerplate words ("Private Limited", "India") from diluting scores.
  const nameFuse = new Fuse(docs, {
    keys: ["nameCore"],
    ignoreLocation: true,
    minMatchCharLength: 2,
    threshold: 0.36,
    includeScore: true,
  });

  const oldNameFuse = new Fuse(oldNameDocs, {
    keys: ["oldNameCore"],
    ignoreLocation: true,
    minMatchCharLength: 2,
    threshold: 0.36,
    includeScore: true,
  });

  // Relaxed secondary Fuse indexes strictly for "Did you mean?" recovery
  // when the primary search yields zero matches.
  const suggestNameFuse = new Fuse(docs, {
    keys: ["nameCore"],
    ignoreLocation: true,
    minMatchCharLength: 2,
    threshold: 0.55,
    includeScore: true,
  });

  const suggestOldFuse = new Fuse(oldNameDocs, {
    keys: ["oldNameCore"],
    ignoreLocation: true,
    minMatchCharLength: 2,
    threshold: 0.55,
    includeScore: true,
  });

  const allStates = Array.from(new Set(companies.map((c) => c.state)));
  const allStatuses = Array.from(new Set(companies.map((c) => c.status)));

  function buildSuggestions(queryCore: string, cinLike: boolean): string[] {
    if (
      cinLike ||
      queryCore.length < 3 ||
      queryCore.length > MAX_FUZZY_QUERY_LENGTH
    ) {
      return [];
    }
    const seen = new Set<string>();
    const out: string[] = [];

    const candidates = [
      ...suggestNameFuse.search(queryCore, { limit: 6 }).map((r) => ({
        label: r.item.company.name
          .replace(/\s+(Private Limited|Limited)$/i, "")
          .replace(/\s+\(?India\)?$/i, "")
          .trim(),
        score: r.score ?? 1,
      })),
      ...suggestOldFuse.search(queryCore, { limit: 4 }).map((r) => ({
        label: (r.item.company.oldName ?? "")
          .replace(/\s+(Private Limited|Pvt Ltd|Limited)$/i, "")
          .trim(),
        score: (r.score ?? 1) + 0.05,
      })),
    ].sort((a, b) => a.score - b.score);

    for (const c of candidates) {
      const key = c.label.toLowerCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);
      out.push(c.label);
      if (out.length >= 3) break;
    }
    return out;
  }

  function applyFacetsAndFilter(
    ranked: InternalMatch[],
    filters: SearchFilters,
    highlightTerms: string[]
  ): Omit<SearchOutcome, "queryMeta"> {
    const stateCounts: Record<string, number> = {};
    const statusCounts: Record<string, number> = {};
    for (const s of allStates) stateCounts[s] = 0;
    for (const st of allStatuses) statusCounts[st] = 0;

    let unfilteredOldNameCount = 0;
    const filtered: SearchResult[] = [];

    for (const item of ranked) {
      const { state, status } = item.doc.company;
      if (item.matchedField === "old_name") {
        unfilteredOldNameCount += 1;
      }

      const matchesState = !filters.state || state === filters.state;
      const matchesStatus = !filters.status || status === filters.status;

      // Live facet counts reflect the other active filter so users never click into dead ends unexpectedly.
      if (matchesStatus) {
        stateCounts[state] = (stateCounts[state] ?? 0) + 1;
      }
      if (matchesState) {
        statusCounts[status] = (statusCounts[status] ?? 0) + 1;
      }

      if (matchesState && matchesStatus) {
        filtered.push({
          company: item.doc.company,
          tier: item.tier,
          reason: item.reason,
          matchedField: item.matchedField,
          score: item.score,
          highlightTerms,
        });
      }
    }

    return {
      results: filtered,
      unfilteredCount: ranked.length,
      unfilteredOldNameCount,
      stateCounts,
      statusCounts,
    };
  }

  function search(rawQuery: string, filters: SearchFilters): SearchOutcome {
    const trimmedRaw = rawQuery.trim();
    const wasTruncated = trimmedRaw.length > MAX_QUERY_LENGTH;
    const effective = wasTruncated
      ? trimmedRaw.slice(0, MAX_QUERY_LENGTH).trim()
      : trimmedRaw;

    if (!effective) {
      const browsed: InternalMatch[] = [...docs]
        .sort((a, b) => defaultSortComparator(a.company, b.company))
        .map((doc) => ({
          doc,
          tier: 6,
          subRank: 0,
          precisionPenalty: 0,
          score: 0,
          reason: "browse",
          matchedField: null,
        }));

      return {
        ...applyFacetsAndFilter(browsed, filters, []),
        queryMeta: {
          raw: rawQuery,
          effective: "",
          wasTruncated: false,
          isEmpty: true,
          isCinLike: false,
          isTooShort: false,
          hasOnlyBoilerplate: false,
          suggestions: [],
        },
      };
    }

    const cinNorm = normalizeCin(effective);
    const cinFolded = foldCinConfusables(cinNorm);
    const cinLike = isCinLikeQuery(cinNorm);

    const queryFull = normalizeFull(effective);
    const queryCore = normalizeCore(effective);
    const queryNormRaw = normalizeText(effective);
    const hasOnlyBoilerplate =
      !cinLike && isBoilerplateOnlyQuery(queryFull);
    const isTooShort = !cinLike && queryNormRaw.length < 3;
    const queryHasParensIndia = /\(\s*india\s*\)/i.test(effective);
    const queryHasPlainIndia = !queryHasParensIndia && /\bindia\b/i.test(queryFull);
    const querySpecifiesLegalForm =
      /\b(private|limited|pvt|ltd)\b/i.test(queryNormRaw);
    const queryCoreTokens = queryCore.split(" ").filter(Boolean);
    const queryFullTokens = queryFull.split(" ").filter(Boolean);

    const matches = new Map<string, InternalMatch>();

    // --- Tiers 1 & 2: CIN matching (isolated to ID-like queries) ---
    if (cinLike) {
      for (const doc of docs) {
        if (doc.cinNorm === cinNorm) {
          upsertBest(matches, {
            doc,
            tier: 1,
            subRank: 0,
            precisionPenalty: 0,
            score: 0,
            reason: "exact_cin",
            matchedField: "cin",
          });
          continue;
        }

        if (doc.cinNorm.startsWith(cinNorm)) {
          upsertBest(matches, {
            doc,
            tier: 2,
            subRank: 0,
            precisionPenalty: 0,
            score: 0.05,
            reason: "cin",
            matchedField: "cin",
          });
          continue;
        }

        if (doc.cinNorm.includes(cinNorm)) {
          // Prefer suffix match (e.g. "100411") over arbitrary mid-string overlap
          const isSuffix = doc.cinNorm.endsWith(cinNorm);
          upsertBest(matches, {
            doc,
            tier: 2,
            subRank: isSuffix ? 1 : 2,
            precisionPenalty: 0,
            score: isSuffix ? 0.08 : 0.12,
            reason: "cin",
            matchedField: "cin",
          });
          continue;
        }

        // Confusable-folded exact or substring match (e.g. "O" typed for "0")
        if (doc.cinFolded === cinFolded) {
          upsertBest(matches, {
            doc,
            tier: 2,
            subRank: 0,
            precisionPenalty: 1,
            score: 0.15,
            reason: "cin",
            matchedField: "cin",
          });
          continue;
        }

        if (cinFolded.length >= 6 && doc.cinFolded.includes(cinFolded)) {
          upsertBest(matches, {
            doc,
            tier: 2,
            subRank: doc.cinFolded.endsWith(cinFolded) ? 1 : 2,
            precisionPenalty: 1,
            score: 0.2,
            reason: "cin",
            matchedField: "cin",
          });
          continue;
        }

        // Bounded Damerau-Levenshtein for full/near-full CIN typos & transpositions
        if (cinFolded.length >= 10) {
          const maxDist = cinFolded.length >= 15 ? 2 : 1;
          const dist = damerauLevenshtein(doc.cinFolded, cinFolded, maxDist);
          if (dist <= maxDist) {
            upsertBest(matches, {
              doc,
              tier: 2,
              subRank: 3,
              precisionPenalty: dist,
              score: 0.25 + dist * 0.1,
              reason: "cin",
              matchedField: "cin",
            });
          }
        }
      }
    }

    // Helper for tie-breaking raw precision on "(India)" vs "India" and "Limited" vs "Private Limited"
    function namePrecisionPenalty(doc: IndexedCompany, isOld: boolean): number {
      let penalty = 0;
      const rawLower = isOld
        ? (doc.company.oldName ?? "").toLowerCase()
        : doc.rawNameLower;
      if (queryHasParensIndia && !rawLower.includes("(india)")) {
        penalty += rawLower.includes("india") ? 1 : 2;
      } else if (queryHasPlainIndia) {
        if (!rawLower.includes("india")) penalty += 2;
        else if (rawLower.includes("(india)")) penalty += 1;
      }
      if (querySpecifiesLegalForm) {
        const docFull = isOld ? doc.oldNameFull : doc.nameFull;
        if (
          queryFull.includes("private limited") &&
          !docFull.includes("private limited")
        ) {
          penalty += 2;
        } else if (
          queryFull.endsWith("limited") &&
          !queryFull.includes("private") &&
          docFull.includes("private limited")
        ) {
          penalty += 2;
        }
      }
      return penalty;
    }

    // --- Tiers 3 & 4: Deterministic exact/prefix matching on name & old_name ---
    if (!cinLike && queryFull.length > 0) {
      if (hasOnlyBoilerplate) {
        // Boilerplate-only queries ("Private Limited", "Limited", "India")
        // use exact substring matching with zero fuzzy noise.
        for (const doc of docs) {
          if (doc.nameFull.includes(queryFull)) {
            upsertBest(matches, {
              doc,
              tier: 3,
              subRank: 2,
              precisionPenalty: namePrecisionPenalty(doc, false),
              score: 0.2,
              reason: "prefix_name",
              matchedField: "name",
            });
          } else if (doc.oldNameFull && doc.oldNameFull.includes(queryFull)) {
            upsertBest(matches, {
              doc,
              tier: 4,
              subRank: 2,
              precisionPenalty: namePrecisionPenalty(doc, true),
              score: 0.25,
              reason: "prefix_old_name",
              matchedField: "old_name",
            });
          }
        }
      } else {
        for (const doc of docs) {
          // Tier 3: Current name exact & prefix
          if (doc.nameFull === queryFull) {
            upsertBest(matches, {
              doc,
              tier: 3,
              subRank: 0,
              precisionPenalty: namePrecisionPenalty(doc, false),
              score: 0,
              reason: "exact_name",
              matchedField: "name",
            });
          } else if (queryCore && doc.nameCore === queryCore) {
            upsertBest(matches, {
              doc,
              tier: 3,
              subRank: 1,
              precisionPenalty: namePrecisionPenalty(doc, false),
              score: 0.04,
              reason: "exact_name",
              matchedField: "name",
            });
          } else if (
            doc.nameFull.startsWith(queryFull) ||
            (queryCore &&
              queryCore.length >= 2 &&
              doc.nameCore.startsWith(queryCore))
          ) {
            upsertBest(matches, {
              doc,
              tier: 3,
              subRank: 2,
              precisionPenalty: namePrecisionPenalty(doc, false),
              score: 0.08,
              reason: "prefix_name",
              matchedField: "name",
            });
          } else if (
            queryCore &&
            queryCore.length >= 2 &&
            doc.nameTokens.some((tok) => tok.startsWith(queryCore))
          ) {
            upsertBest(matches, {
              doc,
              tier: 3,
              subRank: 3,
              precisionPenalty: namePrecisionPenalty(doc, false),
              score: 0.12,
              reason: "prefix_name",
              matchedField: "name",
            });
          }

          // Tier 4: Former (old_name) exact & prefix
          if (doc.oldNameFull) {
            if (doc.oldNameFull === queryFull) {
              upsertBest(matches, {
                doc,
                tier: 4,
                subRank: 0,
                precisionPenalty: namePrecisionPenalty(doc, true),
                score: 0,
                reason: "exact_old_name",
                matchedField: "old_name",
              });
            } else if (queryCore && doc.oldNameCore === queryCore) {
              upsertBest(matches, {
                doc,
                tier: 4,
                subRank: 1,
                precisionPenalty: namePrecisionPenalty(doc, true),
                score: 0.04,
                reason: "exact_old_name",
                matchedField: "old_name",
              });
            } else if (
              doc.oldNameFull.startsWith(queryFull) ||
              (queryCore &&
                queryCore.length >= 2 &&
                doc.oldNameCore.startsWith(queryCore))
            ) {
              upsertBest(matches, {
                doc,
                tier: 4,
                subRank: 2,
                precisionPenalty: namePrecisionPenalty(doc, true),
                score: 0.08,
                reason: "prefix_old_name",
                matchedField: "old_name",
              });
            } else if (
              queryCore &&
              queryCore.length >= 2 &&
              doc.oldNameTokens.some((tok) => tok.startsWith(queryCore))
            ) {
              upsertBest(matches, {
                doc,
                tier: 4,
                subRank: 3,
                precisionPenalty: namePrecisionPenalty(doc, true),
                score: 0.12,
                reason: "prefix_old_name",
                matchedField: "old_name",
              });
            }
          }

          // Tier 5 (deterministic): All query tokens match (e.g. reordered words or "Brand + India")
          if (!isTooShort) {
            const matchTokens =
              queryCoreTokens.length > 0 ? queryCoreTokens : queryFullTokens;
            if (
              allTokensMatchPrefixOrSubstring(
                matchTokens,
                doc.nameTokens,
                doc.nameFull
              )
            ) {
              upsertBest(matches, {
                doc,
                tier: 5,
                subRank: 0,
                precisionPenalty: namePrecisionPenalty(doc, false),
                score: 0.15,
                reason: "prefix_name",
                matchedField: "name",
              });
            } else if (
              doc.oldNameFull &&
              allTokensMatchPrefixOrSubstring(
                matchTokens,
                doc.oldNameTokens,
                doc.oldNameFull
              )
            ) {
              upsertBest(matches, {
                doc,
                tier: 5,
                subRank: 1,
                precisionPenalty: namePrecisionPenalty(doc, true),
                score: 0.18,
                reason: "prefix_old_name",
                matchedField: "old_name",
              });
            }
          }
        }
      }
    }

    // --- Tier 5 (fuzzy): Tuned Fuse.js over core name & old name ---
    // Skipped for CIN-like, boilerplate-only, very short (1–2 char), and
    // oversized (>60 char) queries where Fuse Bitap matching becomes slow/noisy.
    // Also skipped for multi-word queries that already have exact Tier 3/4 hits
    // so near-distance brands (e.g. "Aarohan" vs "Manthan") don't leak in.
    const hasExactMultiWordHit =
      queryCore.includes(" ") &&
      Array.from(matches.values()).some(
        (m) => (m.tier === 3 || m.tier === 4) && m.subRank <= 1
      );
    if (
      !cinLike &&
      !hasOnlyBoilerplate &&
      !isTooShort &&
      !hasExactMultiWordHit &&
      queryCore.length >= 3 &&
      queryCore.length <= MAX_FUZZY_QUERY_LENGTH
    ) {
      const isMultiWord = queryCore.includes(" ");
      const maxFuzzyScore = isMultiWord ? 0.31 : 0.35;
      const oldNameScoreBias = 0.03;

      const nameHits = nameFuse.search(queryCore);
      for (const hit of nameHits) {
        const score = hit.score ?? 1;
        if (score > maxFuzzyScore) continue;
        upsertBest(matches, {
          doc: hit.item,
          tier: 5,
          subRank: 2,
          precisionPenalty: namePrecisionPenalty(hit.item, false),
          score,
          reason: "fuzzy_name",
          matchedField: "name",
        });
      }

      const oldHits = oldNameFuse.search(queryCore);
      for (const hit of oldHits) {
        const score = hit.score ?? 1;
        if (score > maxFuzzyScore) continue;
        upsertBest(matches, {
          doc: hit.item,
          tier: 5,
          subRank: 2,
          precisionPenalty: namePrecisionPenalty(hit.item, true),
          // Small bias favors current name on equal fuzzy quality without
          // letting weak current-name noise beat a much closer former-name match.
          score: score + oldNameScoreBias,
          reason: "fuzzy_old_name",
          matchedField: "old_name",
        });
      }
    }

    const ranked = Array.from(matches.values()).sort(compareMatches);
    const highlightTerms = cinLike
      ? [cinNorm]
      : extractHighlightTokens(effective);

    const faceted = applyFacetsAndFilter(ranked, filters, highlightTerms);
    const suggestions =
      faceted.unfilteredCount === 0
        ? buildSuggestions(queryCore, cinLike)
        : [];

    return {
      ...faceted,
      queryMeta: {
        raw: rawQuery,
        effective,
        wasTruncated,
        isEmpty: false,
        isCinLike: cinLike,
        isTooShort,
        hasOnlyBoilerplate,
        suggestions,
      },
    };
  }

  return { search };
}
