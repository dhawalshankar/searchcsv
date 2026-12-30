# FileSure Company Search

A fast, typo-tolerant Indian company search application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Fuse.js**, and **PapaParse** over the provided 600-record sample dataset (`companies.csv`, kept completely untouched).

Designed for Chartered Accountants, corporate lawyers, and business owners who need to locate the right legal entity quickly — even with spelling mistakes, former names, `Pvt Ltd` vs `Private Limited` differences, partial/typoed CINs, or near-identical twin companies.

## Key Features

- **Multi-field search:** Current registered name, former name (`old_name`), and 21-character CIN (`company_number`).
- **Typo & naming normalization:**
  - Normalizes legal suffixes (`Pvt Ltd` / `Pvt. Ltd.` ↔ `Private Limited`, `Ltd` ↔ `Limited`) strictly in the search index — never mutating official display names.
  - Folds `(India)` and `India` cleanly so twin variants appear together.
  - Handles brand spelling mistakes via tuned Fuse.js indexes (`ignoreLocation: true`, `threshold: 0.36`, separate indexes for current name vs former name).
  - Isolates CIN matching to ID-like queries (exact, prefix/suffix, `O`/`0` & `I`/`1` confusable fallback, and bounded Damerau-Levenshtein for transpositions/typos).
- **5-tier deterministic ranking:**
  1. Exact CIN
  2. Partial / prefix / confusable / near-typo CIN
  3. Exact or prefix current name (full match precision above suffix-stripped core)
  4. Exact or prefix former name (explicitly badged *"Matched former name"*)
  5. Token-all / substring / fuzzy matches (current name above former name)
  - Tie-breakers: raw precision → `Active` first *(tie-breaker only — never hides non-Active records)* → alphabetical name → newer incorporation date → CIN.
- **Near-twin disambiguation:** Every card surfaces registered name (with safe escaped-regex highlighting), status badge (color + text), former name, monospace `tabular-nums` CIN with one-click copy, state, incorporation date, and paid-up capital (`₹ Cr/L`). Clicking opens a detail drawer with a factual CIN structure breakdown.
- **Smart filtering & recovery:**
  - State (`10`) and Status (`4`) filters with live cross-facet counts, active filter pills, and one-click reset.
  - Filter-conflict empty state showing how many valid matches exist outside active filters.
  - Zero-match state with clickable *"Did you mean?"* suggestions (relaxed secondary Fuse pass) and safe truncation for very long inputs (`120`-char active scoring cap) and regex special characters.
  - Shareable URL state via `history.replaceState`.

## Architecture

```text
companies.csv                   # untouched source of truth (600 rows)
src/
  types/company.ts              # domain types
  lib/
    loadCompanies.ts            # server-only PapaParse loader & validation
    format.ts                   # deterministic en-IN date, capital & CIN breakdown helpers
    search/
      normalize.ts              # shared normalization, CIN confusables & Damerau-Levenshtein
      engine.ts                 # 5-tier ranker, tuned Fuse.js indexes, filters & facets
  components/
    SearchApp.tsx               # thin client shell (state, URL sync, pagination, drawer)
    SearchBar.tsx               # accessible search input, clear button, '/' shortcut
    FilterBar.tsx               # status pills, state selector, active filter chips
    ResultCard.tsx              # disambiguation-first card + CIN copy
    CompanyDrawer.tsx           # full record drawer / mobile sheet
    EmptyState.tsx              # filter-conflict & no-match recovery
    HighlightText.tsx           # safe escaped-regex token highlighter
    StatusBadge.tsx             # semantic text + dot badge
  app/
    page.tsx                    # static Server Component calling loadCompanies()
    layout.tsx                  # metadata & viewport
scripts/
  eval-search.ts                # 25 golden query test cases against companies.csv
```

## Scaling Note

For 600 static records (~121 KiB compact JSON, ~15.7 KiB gzipped), build-time CSV loading + client-side search delivers sub-3 ms queries with zero API latency or cold starts. At real MCA scale (50k–millions of records), search would move server-side to Postgres `pg_trgm` or a dedicated engine (Typesense / Meilisearch) with cursor pagination.

## Local Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Verification

```bash
npm run eval       # 25 golden search queries against companies.csv
npm run typecheck  # strict TypeScript check
npm run lint       # ESLint check
npm run build      # static production build
```

See [PRD.md](./PRD.md) for the full dataset audit, design decisions, and trade-offs.
