# FileSure Company Search — Product Requirements Document (PRD)

**Status:** Final — Implemented, Pushed to GitHub & Verified Live on Vercel  
**Target Users:** Chartered Accountants (CAs), corporate lawyers, and business owners  
**Dataset:** `companies.csv` (600 made-up Indian unlisted companies; **read-only, never modified**)  
**Stack:** Next.js `15.5.31` (App Router) · TypeScript (`strict: true`) · Tailwind CSS v4 · Fuse.js · PapaParse · Vercel  
**Related Docs:** [`README.md`](./README.md) · [`ARCHITECTURE.md`](./ARCHITECTURE.md) · [`ai-chats/filesure-development.md`](./ai-chats/filesure-development.md)  
**Submission Deadline:** Thursday, 31 December 2026 at 11:59 pm IST  

---

## 1. Objective & Assessment Rubric

People rarely type an Indian company's name exactly the way it is registered with the MCA. This product is a fast, trustworthy, zero-instruction company search experience designed as if it were going live on `filesure.in` tomorrow.

### Scoring Rubric
| Dimension | Points | Key Expectation |
|---|---:|---|
| AI steering | 35 | Clear asks, critical evaluation, catching real AI mistakes, steering direction |
| System architecture | 20 | Minimal, clean, well-bounded, easy to trace and extend live |
| Functionality | 20 | Typo tolerance, old-name hits, CIN lookup, near-twin disambiguation, filters, empty/no-match/long inputs |
| Presentation | 15 | Public repo, live link, clear story & unscripted video walkthrough |
| Design | 10 | Clear first-time UX, typography, spacing, color, phone + laptop responsiveness |

### Hard Submission Gates (Disqualifying if Missing)
- **Live public URL** (no login / no deployment protection)
- **Public GitHub repository** with all code pushed
- **Full, unedited AI chat history** saved as Markdown (`.md`) files in `ai-chats/` (verify user prompts appear in full; plus share links if using web chats)
- **Walkthrough video** (~5 min, max 10 min, camera + screen, **unscripted**): product demo, end-to-end trace of one query + failure checks, decisions & rejected alternatives, how AI was steered, a real mistake AI made, and how it was fixed
- **Live follow-up readiness:** 30-minute interview call modifying the app live with AI tools

---

## 2. Dataset Audit Findings (`companies.csv`)

Read-only inspection of `companies.csv` — **no records were modified**.

### 2.1 File Metadata
- Size: `61,117` bytes · `600` data rows (`601` LF lines including header, trailing LF)
- Encoding: Pure ASCII (`0` non-ASCII bytes), no UTF-8 BOM
- Formatting: `0` double quotes (`"`), `0` malformed row lengths

### 2.2 Schema & Column Profile
| Column | Observed Format / Type | Populated | Unique | Range / Values |
|---|---|---:|---:|---|
| `company_number` | 21-char CIN string | 600 / 600 | 600 | `U63241UP2023PTC100000` .. `U33535DL1998PTC182063` (first row .. last row in file order; lexicographical range `U10105KL2018PLC137675` .. `U99973WB1988PLC103699`) |
| `name` | Title Case ASCII string | 600 / 600 | 424 | Length `20`–`45` chars (avg `33.8`) |
| `old_name` | Title Case ASCII string or empty | 90 / 600 | 86 | Length `20`–`37` chars (avg `28.8`); `510` empty (`85.0%`) |
| `state` | Full state/UT name | 600 / 600 | 10 | Exact, clean spelling across all rows |
| `incorporated` | ISO date `YYYY-MM-DD` | 600 / 600 | — | `1985-01-05` to `2024-12-17` (40 years) |
| `status` | Enum string | 600 / 600 | 4 | `Active`, `Amalgamated`, `Strike Off`, `Under Liquidation` |
| `paid_up_capital_inr` | Positive integer string (INR) | 600 / 600 | — | `200000` (₹2 L) to `49900000` (₹4.99 Cr); median `23300000` (₹2.33 Cr); all multiples of `100000` |

**Explicitly absent columns (do not assume or fabricate):** city, ROC office, address, directors, LLPIN, NIC industry description.

### 2.3 Missing & Malformed Values
- Only `old_name` is intentionally optional (`510` empty, `90` populated = `15.0%`).
- Across all 7 columns: `0` whitespace-only cells, `0` leading/trailing spaces, `0` double spaces, `0` nullish sentinels (`null`, `none`, `n/a`, `na`, `-`, `--`, `nil`, `unknown`, `tbd`).
- Dates: `600 / 600` valid ISO `YYYY-MM-DD` dates, `0` future dates. By decade: 1980s (`76`), 1990s (`147`), 2000s (`133`), 2010s (`161`), 2020s (`83`).
- Paid-up capital: `600 / 600` clean positive integers (no commas, decimals, or currency symbols).

### 2.4 Company Name Patterns
Every `name` follows: **`<Brand> <Sector> [India | (India)] <Private Limited | Limited>`**
- **25 brands** (1st word, freq `15`–`31`): `Aarohan`, `Bluepeak`, `Chandika`, `Devgiri`, `Everline`, `Falconry`, `Girnar`, `Harbourly`, `Indrayani`, `Jaldhara`, `Kaveriya`, `Lotusfield`, `Manthan`, `Nilgirica`, `Orchidale`, `Parvatiya`, `Quillon`, `Rangoliya`, `Sahyadriya`, `Tarangini`, `Udayan`, `Vasundhra`, `Westbrooke`, `Yashodeep`, `Zephyrus`.
- **12 sectors** (2nd word): `Chemicals` (`65`), `Steels` (`61`), `Textiles` (`60`), `Agro` (`54`), `Healthcare` (`53`), `Trading` (`48`), `Packaging` (`48`), `Electricals` (`48`), `Infra` (`47`), `Foods` (`41`), `Software` (`38`), `Logistics` (`37`).
- **Optional geographic token** (`211` rows / `35.2%`): `India` (`191`) or `(India)` (`20`).
- **Legal suffix:** `Private Limited` (`506` / `84.3%`) or `Limited` (`94` / `15.7%`). Zero LLPs, zero OPCs.
- **Characters:** `0` digits, `0` all-caps, `0` lowercase-start words, `0` `&`/`-`/`.`/`,`/`/`. Only `(` and `)` appear (`20` pairs, exclusively around `(India)`).
- **Length extremes:**
  - Shortest: `Udayan Infra Limited` and `Aarohan Agro Limited` (tied at `20` chars)
  - Longest: `Orchidale Electricals (India) Private Limited` (`45` chars)
- **Edit-distance separation:** Only 1 brand pair is within Levenshtein distance ≤ 3 (`Aarohan` vs `Manthan`, distance `3`). Zero sector pairs are within distance ≤ 3.

### 2.5 Old Name Structure & Cross-Collisions
- `90 / 600` rows (`15.0%`) have `old_name`, spread evenly across statuses: `Active` (`48`), `Amalgamated` (`15`), `Strike Off` (`12`), `Under Liquidation` (`15`).
- Strictly **single-value** (`0` multi-name delimiters), `0` special characters, `0` occurrences of `India` / `(India)`.
- **Inconsistent suffix style inside `old_name` itself:**
  - `Private Limited`: `42` rows
  - **`Pvt Ltd`: `35` rows (`38.9%` of populated old names)** (e.g., `Everline Foods Pvt Ltd`)
  - `Limited`: `13` rows
- Only `1` row keeps the same brand word (`U89543RJ2020PTC122468`: `Nilgirica Electricals Private Limited` ← `Nilgirica Foods Private Limited`). The other `89` changed brand.
- **High-impact cross-collisions:**
  - **`30` rows** have an `old_name` that **exactly matches another company's current `name`** (e.g., `U16488TG1997PTC100685` `Manthan Logistics Private Limited`, old: `Harbourly Electricals Private Limited` vs current `U78609RJ2019PTC145210` `Harbourly Electricals Private Limited`).
  - **`65` rows** have an `old_name` core (ignoring legal suffix) that matches another company's current core name.
  - **`4` duplicate exact `old_name` values** shared by two distinct companies each:
    - `Lotusfield Healthcare Pvt Ltd` (`U95186RJ1992PTC115207`, RJ vs `U60065GJ2012PTC149868`, GJ)
    - `Indrayani Healthcare Private Limited` (`U24017WB2005PTC127948`, WB vs `U28050GJ2000PTC178227`, GJ)
    - `Rangoliya Steels Private Limited` (`U49853GJ1988PTC142196`, GJ vs `U15726GJ2024PTC157266`, GJ)
    - `Aarohan Foods Pvt Ltd` (`U86370TN2015PTC152471`, TN vs `U96869UP1985PTC178638`, UP)

### 2.6 CIN Uniqueness & Validity
- `600 / 600` unique, exact length `21`, matching official CIN regex `^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$`.
- Listing flag: `100%` `U` (Unlisted).
- Entity code: `PTC` (`506`) ↔ `100%` `Private Limited`; `PLC` (`94`) ↔ `100%` `Limited`.
- `0` mismatches between CIN year and `incorporated` year.
- `0` mismatches between CIN state code and `state` column (including `TG` → `Telangana`).
- Observed synthetic patterns: trailing 6 digits step by exactly `+137` (`100000` .. `182063`); 5-digit industry/NIC segment (chars 2–6) is unique for all `600` rows.

### 2.7 State & Status Distributions
| State | CIN | Count | Share |
|---|---|---:|---:|
| Delhi | `DL` | 70 | 11.7% |
| Uttar Pradesh | `UP` | 70 | 11.7% |
| Gujarat | `GJ` | 67 | 11.2% |
| Rajasthan | `RJ` | 65 | 10.8% |
| Karnataka | `KA` | 62 | 10.3% |
| Maharashtra | `MH` | 60 | 10.0% |
| West Bengal | `WB` | 57 | 9.5% |
| Kerala | `KL` | 52 | 8.7% |
| Tamil Nadu | `TN` | 52 | 8.7% |
| Telangana | `TG` | 45 | 7.5% |

| Status | Count | Share |
|---|---:|---:|
| `Active` | 339 | 56.5% |
| `Amalgamated` | 91 | 15.2% |
| `Strike Off` | 85 | 14.2% |
| `Under Liquidation` | 85 | 14.2% |

**`43.5%` (`261` rows) are non-Active** — due-diligence users must always be able to find historical entities by default.

### 2.8 Duplicate & Near-Duplicate Clusters
Exact duplicate rows ignoring CIN: **`0`**.  
Name-level collisions are pervasive:
| Collision Type | Count | Example |
|---|---|---|
| Exact duplicate `name` | **132 groups** (`308` rows / `51.3%`) | `Manthan Logistics Private Limited` (5), `Kaveriya Trading Private Limited` (5), `Devgiri Chemicals Private Limited` (5), `Vasundhra Chemicals Private Limited` (5) |
| Exact `name` + same `state` | **28 groups** | `Parvatiya Trading Private Limited` (KA): `1992-08-08` Active ₹4.67 Cr vs `1993-05-17` Strike Off ₹40 L |
| Exact `name` + same `state` + same `status` | **8 groups** | `Manthan Logistics Private Limited` (TG, both Active): `U16488TG1997PTC100685` (`1997-10-23`, ₹4.29 Cr, old: `Harbourly Electricals Private Limited`) vs `U98736TG2000PTC157129` (`2000-12-05`, ₹3.28 Cr, old: `Harbourly Trading Pvt Ltd`) |
| Exact `name` + same `state` + same year | **1 group** | `Everline Agro Private Limited` (GJ, `1987`): `U55060GJ1987PTC151649` (`1987-11-18`, Strike Off, ₹3.04 Cr) vs `U97818GJ1987PTC174665` (`1987-05-27`, Under Liquidation, ₹2.95 Cr) |
| Same core, different legal suffix | **44 groups** (`46` if folding `(India)`→`India`) | `Bluepeak Infra India Limited` (RJ) vs `Bluepeak Infra India Private Limited` (TN); folding adds `Lotusfield Chemicals` & `Orchidale Electricals` cross-variants |
| `(India)` vs plain `India` twins | **7 groups** | `Indrayani Packaging (India) Private Limited` (DL) vs `Indrayani Packaging India Private Limited` (TN) |
| Same `brand + sector` ignoring `India`/`(India)` & suffix | **177 groups** (`517` rows / `86.2%`, out of `260` pairs) | Largest clusters: `manthan logistics` (7) and `yashodeep agro` (7) |

---

## 3. Product Requirements

### 3.1 Functional Requirements
1. **Multi-field search:** Find companies by current `name`, `old_name`, or `company_number` (CIN).
2. **Typo & naming variation tolerance:**
   - Spelling mistakes, swapped/dropped letters (e.g., `Vasundhara` → `Vasundhra`, `Kaverya` → `Kaveriya`).
   - Suffix equivalence: `Pvt Ltd`, `Pvt. Ltd.`, `Private Limited`, `Ltd`, `Limited`.
   - Parenthetical normalization: `India` ↔ `(India)`.
   - CIN tolerance: lowercase, spaces/hyphens, partial/suffix/prefix lookup (e.g., `100411`, `U91543WB1991`), and minor 1–2 character typos (`O` vs `0`, transposed digits).
3. **Clear match attribution:** Visually highlight matched terms and explicitly badge when a hit matched via **`old_name`** (*"Formerly: …"*) or **`CIN`**.
4. **Near-twin disambiguation:** Every result card must show enough metadata to distinguish two identical names immediately:
   - Official registered `name` (never mutated)
   - `status` badge (text + color)
   - `old_name` (prominent when matched via old name, subtle when present otherwise)
   - Monospace `company_number` (with one-click copy)
   - `state` · `incorporated` date · formatted `paid_up_capital_inr` (Indian numbering / Cr & L)
   - Optional detail drawer/sheet for inspecting the full official record comfortably.
5. **Filtering:** Filter by **State** (10 values) and **Status** (4 values) using `AND` logic alongside search. Display active filters, result count, live/useful facet counts, and one-click reset.
6. **Input states & recovery:**
   - **Empty query:** Useful browsable directory state showing total count (`600` companies), clear value prop, and clickable sample searches showcasing typo, old-name, and CIN lookup.
   - **No matches (query only):** Clear explanation + actionable suggestions (shorter keyword, check CIN, remove typos, clickable relaxed/suggested queries).
   - **Filter conflict (matches exist outside active filters):** Explicitly tell the user *"No matches in Delhi · Active — **X companies match** if you clear filters"* with a one-click reset button.
   - **Very long / special-character input:** Safe handling with no UI overflow, no regex crashes, no ReDoS freezes (cap active scoring length, escape regex metacharacters, clamp echoed query display).
7. **Shareable workflow:** Sync query and active filters to the URL so CAs/lawyers can share filtered search links (proposed: `window.history.replaceState` to avoid unnecessary Suspense boilerplate).

### 3.2 UX & Design Requirements
- **Tone:** Clean, authoritative legal/financial registry aesthetic appropriate for `filesure.in` — crisp light surface, restrained navy/slate palette + single brand accent, clear visual hierarchy, generous whitespace.
- **Typography:** Clean sans-serif UI font + **`tabular-nums` monospace** for CIN, dates, and capital figures so near-twin rows align vertically.
- **First-time clarity:** Search-first layout understandable in < 2 seconds with zero instructions.
- **Responsive:** First-class phone (`375px`+) and laptop (`1280px`+) layouts; single-column stacked cards on mobile, `min-w-0` + `break-words` to prevent overflow, `font-size >= 16px` on mobile search input (prevents iOS auto-zoom), 44px+ touch targets.
- **Accessibility:** Explicit labels/`aria-label`, `aria-live="polite"` result count updates, keyboard navigation (`/` to focus search optional, `Escape` closes drawer), WCAG AA contrast on badges and muted text, status never conveyed by color alone.

---

## 4. Critical Architecture Evaluation & Decisions

### 4.1 Comparative Decisions
| Area | Rejected Alternatives | Chosen Approach | Rationale |
|---|---|---|---|
| **Data ingestion** | Client `fetch` + browser PapaParse (waterfall + flicker); pre-build `.json` script (two sources of truth) | **Server Component reads `companies.csv` once via PapaParse** (static build) → passes `Company[]` prop | Single source of truth, zero fetch waterfall, zero client PapaParse bytes, auto-updates if CSV changes |
| **Name normalization** | Raw strings (breaks on `Pvt Ltd` / `(India)`); heavy NLP/Soundex (unpredictable, overkill for 25 brands) | **Shared deterministic normalizer (`normalize.ts`)** producing `normalizedFull` & `normalizedCore` (also strips leading `M/s`/`The`, standalone `and`, and optional `india`) | Exact same function runs at index & query time; display strings stay untouched |
| **Fuzzy matching** | Raw Fuse.js on all fields (digit noise on CIN, suffix dilution, `location: 0` penalty); custom Levenshtein/n-gram engine | **Targeted Fuse.js on `coreName` & `coreOldName`** (`ignoreLocation: true`, `threshold: 0.36`, cutoffs `≤ 0.31` multi-word / `≤ 0.35` single-word, `minMatchCharLength: 2`, capped at `60` chars) **+ separate CIN matcher** | Uses Fuse.js where it excels; isolates CIN matching from text noise; skips fuzzy for 1–2 char, boilerplate-only, oversized, and exact multi-word hits |
| **Ranking** | Raw Fuse.js float score (old-name collisions tie/beat current names); 10-weight composite formula | **5-tier deterministic ranker** + clear tie-breakers | Easy to trace live in 60s; guarantees current names beat colliding old names while surfacing old-name hits |
| **Filtering** | Fuse.js extended search operators (fragile, hides unfiltered count) | **In-memory `filter()` after ranking** | `< 0.1 ms` on 600 rows; computes `unfilteredMatchCount` and facet counts for free |
| **Performance** | Web Worker / API routes / DB / virtualization library | **Synchronous `useMemo` + 30-row progressive pagination** (`Show 30 more`) | 600 rows ≈ `121 KiB` compact JSON (`~15.7 KiB` gzipped); measured `p50 = 1.05 ms`, `p95 = 4.84 ms`, `max = 6.36 ms`; pagination keeps DOM fast and preserves native `Ctrl+F` |

### 4.2 Five-Tier Ranking Rules
1. **Exact CIN** (`company_number` matches normalized alphanumeric query)
2. **Partial / prefix / near-typo CIN** (activated *only* for ID-like queries containing digits or `U`/`L` CIN patterns; max edit distance `2`)
3. **Exact or prefix current `name`** (raw/normalized full match ranks above suffix-stripped core match)
4. **Exact or prefix `old_name`** (always badged *"Matched former name"*)
5. **Token-all / substring / Fuse.js fuzzy matches** (current-name hits sorted ahead of old-name hits at comparable fuzzy quality)

**Deterministic tie-breakers within each tier:**
1. Exact full match precision (e.g., typing `Limited` favors `PLC` over `PTC`; typing `(India)` favors `(India)` over plain `India`)
2. `Active` before non-`Active` *(tie-breaker only — never hides non-Active rows)*
3. Alphabetical `name`
4. Newer `incorporated` date
5. `company_number`

### 4.3 Unnecessary Complexity Explicitly Excluded
- Backend API routes, database, Postgres/Elasticsearch/Meilisearch
- Web Workers, IndexedDB, Redux/Zustand, React Query
- Virtual scrolling libraries (`react-window` / `react-virtual`)
- Heavy NLP / phonetic encoders (Soundex / Metaphone) / large synonym maps
- Speculative CSV repairs proven unnecessary (BOM hacks, multi-delimiter `old_name` splitters, dirty date parsers, LLPIN branches)
- Fuse-index-slicing highlighters (use a simple escaped-regex token highlighter instead — safer, zero shifted-index bugs, zero ReDoS risk)
- Distracting extras (charts, dark mode toggle, auth, multi-column sort menus)

### 4.4 Trade-offs & Scaling Boundary
- **Client-side static data** gives instant UX, zero cold starts, and trivial debugging — **breaks down past ~20k–50k rows**. For real full MCA scale (millions of records), migrate search to server-side Postgres `pg_trgm` / Meilisearch / Typesense with cursor pagination.
- **Static build ingestion** guarantees zero runtime FS issues on Vercel; updating `companies.csv` requires a rebuild/redeploy.
- **No phonetic library** keeps results deterministic and debuggable; extreme phonetic rewrites beyond Fuse.js edit tolerance won't match.
- **`history.replaceState` URL sync** keeps client shell simple (no `<Suspense>` requirement for `useSearchParams`), though URL filters hydrate on client mount rather than SSR.

---

## 5. Actual File Structure

```text
companies.csv                      # untouched source of truth (600 rows, 61,117 bytes)
PRD.md                             # finalized product requirements & CSV audit
ARCHITECTURE.md                    # plain-English architecture walkthrough + Mermaid diagrams
README.md                          # quick overview, sample searches, and local setup
docs/images/                       # 5 crisp SVG reference diagrams
ai-chats/
  filesure-development.md          # unedited .md export of AI development chat
src/
  types/company.ts                 # Company, SearchResult, MatchReason, Filters, SearchOutcome
  lib/
    loadCompanies.ts               # server-only PapaParse loader + strict schema validation
    format.ts                      # deterministic en-IN date, ₹ Cr/L & 6-part CIN parser
    search/
      normalize.ts                 # text, suffix, M/s/The, (India), CIN & Damerau-Levenshtein
      engine.ts                    # 4 Fuse.js indexes, 5-tier ranker, facets & suggestions
  components/
    SearchApp.tsx                  # thin client shell (state, URL sync, pagination, drawer focus)
    SearchBar.tsx                  # accessible search input, clear, '/' shortcut, truncation alert
    FilterBar.tsx                  # State & Status filters + live cross-facet counts + chips
    ResultCard.tsx                 # stretched-button card, badges, highlight & CIN copy
    CompanyDrawer.tsx              # focus-trapped detail drawer + 6-part CIN breakdown
    EmptyState.tsx                 # filter-conflict & true zero-match ("Did you mean?") UI
    HighlightText.tsx              # safe escaped-regex token highlighter
    StatusBadge.tsx                # semantic dot + text status badge
  app/
    globals.css                    # Tailwind v4 tokens & tabular-nums monospace utility
    layout.tsx                     # metadata, viewport & shell
    page.tsx                       # static Server Component (force-static) calling loadCompanies()
scripts/
  eval-search.ts                   # 25 golden query test cases against real CSV
  edge-qa.ts                       # exhaustive QA (600 CINs, 90 old names, collisions, perf, security)
```

---

## 6. Edge Cases & Golden Evaluation Test Set

Real test queries directly sourced from `companies.csv` to run in `scripts/eval-search.ts` and manually in the UI:

| Category | Test Query | Expected Behavior |
|---|---|---|
| Exact CIN | `U91543WB1991PTC100411` | Returns `Quillon Agro India Private Limited` #1 |
| Lowercase / spaced CIN | `u91543 wb1991 ptc100411` | Same #1 hit |
| Partial CIN | `100411` | Returns `U91543WB1991PTC100411` #1 |
| Typoed CIN (`O` vs `0`) | `U91543WB1991PTC1O0411` | Recovers `U91543WB1991PTC100411` cleanly |
| Brand typo | `Vasundhara` / `Kaverya` / `Yashodp` | Finds `Vasundhra` / `Kaveriya` / `Yashodeep` |
| Old name (`Pvt Ltd` stored) | `Everline Foods Private Limited` | Hits `U91543WB1991PTC100411` with *"Matched former name"* badge |
| Old name typo | `Evrline Foods Pvt Ltd` | Still finds `U91543WB1991PTC100411` |
| Current ↔ old collision | `Harbourly Electricals Private Limited` | Current `U78609RJ2019PTC145210` ranked #1; renamed `U16488TG1997PTC100685` shown right after with old-name badge (+ 5 additional `India`/`Limited`/`old_name` variants) |
| Duplicate `old_name` | `Aarohan Foods Pvt Ltd` | Surfaces both renamed companies (`TN` & `UP`) with distinct metadata |
| `(India)` vs `India` twin | `Indrayani Packaging India` | Matches both `(India)` (`DL`) and `India` (`TN`) |
| Legal suffix precision | `Bluepeak Infra India Limited` | Ranks `PLC` (`RJ`) above `PTC` (`TN`) |
| Exact `(name, state, status)` twins | `Manthan Logistics Private Limited` + `Telangana` + `Active` | Shows both 1997 (`₹4.29 Cr`) and 2000 (`₹3.28 Cr`) entities clearly differentiated |
| Same `(name, state, year)` twins | `Everline Agro Private Limited` + `Gujarat` | Shows both 1987 records (`Strike Off` vs `Under Liquidation`, exact dates & capital) |
| Very short query | `a` / `sh` | No noisy fuzzy dump; prefix/substring only |
| Filter hiding valid matches | `Quillon Agro` + `Maharashtra` | Empty state explicitly shows unfiltered match count (`5`: 4 current + 1 old_name in KA) + one-click clear |
| Regex / special chars | `.*+?[](){}\` | No crash, no hang, clean no-match state |
| Very long input | 500-char legal paragraph | Input stays usable, no layout overflow, capped scoring, clean recovery message |
| Empty input | `""` | Clean directory view (`600` companies, 30 shown, *"Show more"* button, sample chips) |

---

## 7. Implementation Status & Verification

### Completed Phases
1. **[x] Phase 1 — Scaffold & Data Loader:** Next.js App Router (`15.5.31`), TypeScript (`strict: true`), Tailwind v4, Fuse.js, PapaParse installed and configured. `loadCompanies.ts` strictly parses and validates all `600` rows from the untouched `companies.csv`.
2. **[x] Phase 2 — Search Engine & Evaluation Harness:** Implemented `normalize.ts` and `engine.ts` (4 Fuse.js indexes, 5-tier ranker, CIN confusables + Damerau-Levenshtein, live cross-facet counts, `Did you mean?` fallback). Tuned after real test failures:
   - Fixed weak `0.435` current-name fuzzy noise outranking `0.163` old-name hit (`"Evrline Foods Pvt Ltd"`).
   - Tightened post-Fuse score cutoffs (`0.31` multi-word / `0.35` single-word) and added `hasExactMultiWordHit` guard so exact multi-word lookups never leak near-distance brands (`"Aarohan"` vs `"Manthan"`).
   - Added `MAX_FUZZY_QUERY_LENGTH = 60` (cut worst-case 5,000-char paste latency from `154 ms` → `6.36 ms`).
   - Handled leading `M/s` / `M/s.` / `The`, standalone `and` (`&`), and `India` precision penalty.
3. **[x] Phase 3 — UI Components & Disambiguation UX:** Built all 8 components with stretched accessible card buttons (no nested interactive controls), `Matched former name` / `CIN` / `Close spelling match` badges, `tabular-nums` monospace CIN + copy button + `sr-only` confirmation, focus-trapped `CompanyDrawer` with 6-part CIN breakdown, `FilterBar` with live cross-facet counts, `EmptyState` (filter-conflict + suggestions), and `history.replaceState` URL sync.
4. **[x] Phase 4 — Automated QA, Docs & Hardening:**
   - `npm run eval`: **25 / 25 passed**
   - `scripts/edge-qa.ts`: **0 failures** — exact/formatted/suffix/prefix CINs `600/600`, confusable/transposed/del-1 sample `100/100`, old names & suffix-flips `90/90`, cross-collisions `30/30`, security payloads & facet invariants passed; `p50 = 1.05 ms`, `p95 = 4.84 ms`, `max = 6.36 ms`
   - `npm run typecheck` (`0` errors) · `npm run lint` (`0` errors, `0` warnings) · `npm run build` (**succeeded**, `○ /` statically prerendered, `21.6 kB` route / `124 kB` First Load JS)
   - SSR HTML probe verified `HTTP 200`, landmarks, `aria-live`, no nested `article[role="button"]`, and zero error boundaries
   - Wrote plain-English [`README.md`](./README.md), [`ARCHITECTURE.md`](./ARCHITECTURE.md) with Mermaid diagrams, and 5 SVG diagrams in `docs/images/`

### Remaining Before Submission (Due 31 Dec 2026, 11:59 pm IST)
- [x] **Live browser check** completed by user on desktop & mobile.
- [x] **Public GitHub repo** pushed.
- [x] **Vercel deployment** live and checked.

