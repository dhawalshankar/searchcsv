# FileSure Company Search — Full AI Conversation Export

> Exported verbatim from the raw Antigravity conversation transcript (`transcript_full.jsonl`). Original order and wording are preserved without summarizing or editing. Internal tool calls, thinking traces, and system notifications are omitted; every user prompt and visible assistant response is included in full.

---

## User (2026-12-30 22:42:19 IST)

Act as a senior software engineer and product architect.

Read the complete FileSure assignment requirements.

We are building a production-quality Indian company search
application for CAs, lawyers and business owners.

Our chosen stack:
- Next.js App Router
- TypeScript
- Tailwind CSS
- Fuse.js
- PapaParse
- Vercel

Do not write any code yet.

Break down the requirements into functional, technical,
UX and deployment requirements.

Identify potential edge cases and hidden complexities.

Return a structured implementation plan.

Company search
Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.
FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.
Use AI. We expect it. Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.
There is one task. It takes about 3 hours. Send everything from the [Send your work](https://careers.filesure.in/project/send) tab by Thursday, 31 December at 11:59 pm India time.
The task: build a company search
People rarely type a company’s name the way it’s registered. Build a search page over our list of 600 made-up companies that finds the right one anyway. It should:
Find companies by name, old name or company number, even with a spelling mistake
Show enough to tell two similar companies apart
Filter by state and status
Make it clear when nothing matches, and what to try next
[Download the company list (CSV)](https://careers.filesure.in/public/data/companies.csv)
Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).
How we assess the project. AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:
How clear and pleasant it is to use, the first time, with no instructions
Layout, typography, spacing and colour
How it looks and works on a phone as well as on a laptop
What it shows when the input is empty, wrong, or very long
What to send
Live link to the page. It must open for anyone, without signing in.
Code repository. A public GitHub link, with all your code pushed.
Your full AI chats. Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, and also save each chat as a Markdown file (.md) in a folder named ai-chats in your repository. Use a chat-export browser extension: it saves the whole chat as Markdown in one click. We need Markdown, not PDF or screenshots. Open the file and check it shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.
A video where you show us your project, as you would in a live interview. About 5 minutes, 10 at most. How to make it is just below.
Without the AI chats and the video, the project is not reviewed.
The video: show us your project, as you would in a live interview
Imagine we are sitting across from you and we say, “Show us what you built.” Share your screen, turn your camera on, and talk us through it. About 5 minutes is enough, 10 at most.
We’d like to hear the story of your project:
What you built. Open the page and use it, the way a customer would.
How the parts connect. Trace one example from input to result. What could go wrong and how would you check it? You can use AI throughout. You don’t need to write or explain individual lines of code.
The decisions you made. What did you choose, and why? What did you decide against?
How you steered the AI. What did you ask for, and where did you have to change its direction?
What the AI got wrong. Show us a real example.
How you fixed it. How did you notice, and what did you do?
Talk to us, don’t read to us. In an interview you wouldn’t read your answers from a page, so please don’t do it here, and don’t ask AI to write a script. A few points on paper are fine. So are pauses, small mistakes and simple English. You built this, so nobody can explain it better than you.
If you read from a script, we can’t take your project forward, because we can’t tell what you understand.
The next round: live, with your AI tools
If we shortlist you, we meet for 30 minutes on a video call. You share your screen, and we ask you to change something in your own page, live, using whatever AI tools you like, while you talk us through it.
What we look at
Does it work? We’ll search for misspelt names, old names and near-twins.
Is it well designed? Would a first-time visitor understand it and enjoy it?
How do you prompt? Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer.
Do you understand what you built? Can you explain it simply?
[Send my project](https://careers.filesure.in/project/send)

---

## Assistant (2026-12-30 22:42:27 IST)

Below is the full requirements breakdown, edge-case analysis, key architectural decisions, and phased implementation plan for the FileSure Company Search app. No code has been written yet.

> [!IMPORTANT]
> **Hard submission gates & timing:** You have until **Thursday, 31 December 2026 at 11:59 pm IST** (~25 hours from now). Two deliverables will disqualify the submission if missing: **unedited Markdown exports of every AI chat** in `ai-chats/*.md`, and a **5–10 minute unscripted camera + screen walkthrough**. The rubric weights **AI steering (35 pts)** highest, ahead of **architecture (20)**, **functionality (20)**, **presentation (15)**, and **design (10)**.

---

## 1. Requirements Breakdown

### A. Functional Requirements
1. **Multi-field company search** across the ~600-record dataset:
   - Current registered company name
   - Former / old company name(s) (must clearly surface *why* it matched when hit via an old name, e.g., *"Formerly: X Pvt. Ltd."*)
   - Company registration number (CIN / LLPIN / whatever ID format `companies.csv` uses — exact and partial/prefix matches, plus minor typos)
2. **Typo-tolerant & real-world matching**:
   - Handles spelling mistakes, transposed letters, missing words, extra punctuation/spaces, and case differences.
   - Handles common Indian naming variations (e.g., `Pvt Ltd` vs `Private Limited`, `&` vs `and`, `Corp` vs `Corporation`, `Co` vs `Company`, `Ind` vs `India`, `Tech` vs `Technologies`).
3. **Near-twin disambiguation**:
   - Results must display enough discriminating metadata to immediately tell two identically or similarly named entities apart (e.g., CIN/company number, status, state/city/ROC, incorporation date/year, entity type/category, former name).
   - If the dataset includes a detail panel or expandable row, show the full official record without cluttering the scannable list.
4. **Filtering**:
   - Filter by **State** (exact values normalized from dataset).
   - Filter by **Status** (e.g., Active, Strike Off, Amalgamated, Under Liquidation, etc. — derived directly from the CSV, not hardcoded blindly).
   - Search and filters compose cleanly (`AND` logic), show active filter state + count of matching results, and support one-click reset (both individual filter chips and "Clear all").
5. **Input states & recovery**:
   - **Empty query**: Useful default browsing state (e.g., total directory count, quick sample searches demonstrating typo / old-name / CIN lookup, or browsable list sorted sensibly) — clear on first visit with zero instructions.
   - **No-match / wrong query**: Clear empty state distinguishing between *"no companies match your search"* vs. *"your active filters are hiding X matches for this query"* (huge UX win for CAs/lawyers). Provide concrete next-step suggestions: remove filters, check CIN format, search a shorter keyword, or offer clickable "Did you mean?" / relaxed-query suggestions when available.
   - **Very long input**: Enforce safe handling (sensible truncation/warning for matching + graceful display wrapping, zero horizontal overflow or UI freeze).
6. **Direct shareability / workflow utility** (high-value bonus for CAs & lawyers):
   - Sync query and filters to URL search params so a CA can copy a link and share filtered results with a colleague or client.
   - One-click copy for company number (CIN/LLPIN) with subtle confirmation.
   - Highlight matched text (and explicitly badge/show *"Matched old name"* or *"Matched CIN"*) so users immediately trust *why* a row appeared.

### B. Technical & Architecture Requirements
1. **Stack alignment**: Next.js App Router, TypeScript (`strict: true`), Tailwind CSS, Fuse.js, PapaParse, Vercel.
2. **Data ingestion & parsing pipeline**:
   - Store `companies.csv` in the repo (or validate once at build time via a typed loader module using PapaParse with header trimming, BOM handling, and schema validation).
   - Inspect the actual CSV **before** finalizing types, normalization, and filter lists so there are zero assumed column names or dropped rows.
   - Produce a normalized, typed internal model that keeps **display values untouched** (exact official MCA spelling/casing) and stores **search-optimized fields separately** (normalized name, stripped legal suffixes, normalized old names, uppercase stripped CIN/number, compact tokens).
3. **Layered search architecture (do NOT rely on raw Fuse.js defaults alone)**:
   - Fuse.js is great for fuzzy text, but notoriously poor out-of-the-box for exact ID matching, short acronyms, and suffix-heavy Indian company names.
   - Design a **pure, framework-agnostic search module** (`src/lib/search/...`) with a deterministic ranking pipeline:
     1. Query preprocessing (trim, collapse whitespace, cap max processing length, detect likely CIN/number pattern, expand/normalize abbreviations and punctuation).
     2. Hard pre-filtering or post-filtering by State and Status (also compute match counts *without* filters so the no-results state can tell the user when filters hid valid matches).
     3. Tiered scoring:
        - **Tier 1**: Exact company number (CIN/LLPIN) match (ignoring spaces/hyphens/case)
        - **Tier 2**: Exact normalized name / exact old-name match
        - **Tier 3**: Prefix / substring / token-all match on name or old name, and prefix/fuzzy match on company number
        - **Tier 4**: Fuse.js weighted fuzzy match across normalized name, raw name, old names, and company number
     4. Deterministic tie-breaking (e.g., Active before Strike Off, exact name before former name, alphabetical).
   - Keep this module **decoupled from React components** so it is easy to test with a quick Node/Vitest/script suite and easy to modify during the **30-minute live follow-up interview**.
4. **Performance & rendering**:
   - With ~600 rows, client-side search after loading pre-parsed data is instant (<5–10 ms per keystroke) with zero API latency, zero cold starts, and reliable offline/static behavior on Vercel.
   - Pass the parsed dataset from a Server Component (or static import parsed once on the server at build/render time) to the interactive client search shell — avoids shipping raw CSV parsing work on every keystroke and keeps the client bundle clean. Note: avoid serializing redundant blobs; keep the payload lean.
   - Keep search input responsive (short debounce or `useDeferredValue`, never block typing) and render sensibly (pagination or windowed slice, e.g., 25–50 results with "Show more" if all 600 are browsable).
5. **Code quality & testability**:
   - Zero TypeScript errors, zero lint errors, clean separation: `types/`, `lib/csv` (ingestion & normalization), `lib/search` (ranking & query analysis), `components/` (presentation), `app/` (route & layout).
   - Include a lightweight automated **search evaluation harness** (golden test cases drawn straight from `companies.csv`: exact CIN, typoed CIN, old name, typoed old name, `Pvt Ltd` vs `Private Limited`, near-twins, ambiguous words, empty, garbage, 500-char input). This directly doubles as proof of rigor for the **AI steering & verification** story in the video.

### C. UX & Design Requirements
1. **Target persona & visual tone**:
   - Users are **CAs, lawyers, and business owners** — high trust, precision, and scannability beat flashy marketing fluff.
   - Aesthetic: authoritative legal/financial registry feel — crisp light surface, restrained primary brand accent (deep navy/slate + muted blue or teal), subtle borders, semantic status badges (green = Active, amber = under process/dormant, red/slate = Strike Off/Liquidated — never rely on color alone, always include text labels).
   - Typography: clean sans-serif for UI/names, **`tabular-nums` monospace** for CIN/LLPIN and dates so near-twin rows line up vertically for instant visual scanning.
2. **First-time clarity (zero instructions)**:
   - Immediately recognizable search-first header with concise value proposition, generous input size, clear placeholder illustrating real inputs (name, former name, or CIN), and instant focus affordance (`/` or `⌘K` optional shortcut).
   - Show result count and clear status line directly above results.
3. **Disambiguation layout**:
   - Each result row/card prioritizes:
     - Official registered name (with match highlights) + Status badge
     - *"Formerly: [old name]"* line (prominent when matched via old name, subtle otherwise)
     - Monospace CIN/number (with copy button) · State / City / ROC · Incorporation year · Entity type
   - Clicking a row opens a clean detail drawer/panel (desktop side panel or modal, mobile full-width sheet/drawer) with complete record details and field labels — keeps list density crisp while letting professionals verify everything.
4. **Responsive design (phone + laptop)**:
   - Mobile-first: single-column stacked result cards, thumb-friendly 44px+ touch targets, no clipped tables, no horizontal scroll on long company names (`break-words` / `min-w-0`), filters collapse into a clean drawer/row or horizontally scrollable chip/select layout.
   - Desktop: centered readable max-width container (`max-w-5xl` or `max-w-6xl`), inline filter controls (or left sidebar if field count warrants), comfortable whitespace, sticky search bar optional if list is long.
5. **Accessibility**:
   - Semantic landmarks, explicit `<label>`/`aria-label` on search and filter controls, `aria-live="polite"` announcing result count updates, keyboard navigation (`Escape` clears detail drawer, proper focus rings), WCAG AA contrast on badges and muted metadata.
6. **Long / weird input resilience**:
   - Search bar never expands awkwardly or pushes buttons off-screen; long queries scroll cleanly inside the input and wrap safely in any "No results for `...`" echo (clamped/truncated cleanly in display).

### D. Deployment, Delivery & Assessment Requirements
1. **Vercel deployment**:
   - Public URL, no auth wall or Vercel deployment protection enabled.
   - Proper page `<title>`, meta description, favicon, Open Graph metadata (looks like it could go live on `filesure.in` tomorrow).
   - Verify production build (`npm run build`) and test the deployed URL on both desktop and mobile viewports (not just `localhost`).
2. **Repository & AI chat hygiene**:
   - Public GitHub repository with clean commit history and clear `README.md` (architecture overview, design decisions, local setup, live URL).
   - `ai-chats/` folder containing **complete, unedited `.md` exports** of every AI conversation used (including this planning chat!). Verify each file actually contains your full user prompts and AI responses before pushing.
3. **Video walkthrough (~5 min, max 10 min)**:
   - Camera + screen, unscripted, conversational. Plan to cover:
     1. Live product demo as a customer (typo, old name, near-twin, CIN, filters, no-match, mobile view).
     2. End-to-end trace of one search query from keystroke → normalization → tiered match → filter → UI render + failure modes and how you verified them.
     3. Decisions made & rejected alternatives (e.g., why client-side over backend DB, why layered ranking over raw Fuse.js).
     4. Real examples of how you steered the AI, **something the AI actually got wrong**, and how you caught and fixed it.
4. **Live follow-up readiness**:
   - Structure code so you understand every boundary clearly and can comfortably modify ranking, filters, or UI live in 30 minutes with AI tools.

---

## 2. Edge Cases & Hidden Complexities

| Category | Edge Case / Hidden Complexity | Why It Matters & How to Handle |
|---|---|---|
| **Indian Entity Naming** | `Pvt Ltd` / `Pvt. Ltd.` / `Private Limited` / `LLP` / `OPC` / `(India)` / `Ltd.` | Fuse.js heavily penalizes differing string lengths and unmatched suffix tokens. Normalize legal suffixes in the **search index** (never in the displayed name) so users typing `"ABC Tech Pvt Ltd"` still match `"ABC TECHNOLOGIES PRIVATE LIMITED"`. |
| **Punctuation & Symbols** | `&` vs `and`, hyphens (`Indo-German` vs `Indo German`), dots (`A.B.C.` vs `ABC`), apostrophes, extra spaces, leading `"M/s"` or `"The"` | Strip/normalize punctuation consistently for both index and query; keep an exact normalized representation and a collapsed alphanumeric representation for acronyms. |
| **Former / Old Names** | Multiple historical names in one cell (delimited by `;`, `|`, `,`, or newlines), blank cells, or old names containing dates/notes | Check actual CSV formatting first! Parse old names into an `oldNames: string[]` array so Fuse.js matches each historical name individually rather than diluting score across one giant concatenated string. Always label when a match came from an old name. |
| **Company Number (CIN / LLPIN)** | Standard Indian CIN is 21 chars (`U72900MH2018PTC123456`) where chars 1–1 and 7–8 encode listing status/state; LLPIN is `AAA-1234` | Fuzzy matching on 21-char IDs produces noisy false positives with raw Fuse.js, while a 1-char typo (`O` vs `0`, `I` vs `1`, missing hyphen) breaks exact match. Strip spaces/hyphens, uppercase, give exact & prefix matches top priority, and allow low-distance fuzzy matching **only** for ID-like queries (preventing garbage text from matching random CIN digits). |
| **Fuse.js Scoring Traps** | Default `location: 0, distance: 100` severely penalizes matches past character ~30 of a long company name; default `threshold: 0.6` returns wildly irrelevant noise | Set `ignoreLocation: true` (or carefully tuned distance), tune `threshold` conservatively (~0.3–0.4 per tier), enable `minMatchCharLength`, and test against real near-twins so `"Shree"` doesn't swamp everything and a typo in the *last* word still ranks high. |
| **Short & Generic Queries** | 1–2 character inputs (`"a"`, `"sh"`), stop-word-only queries (`"private limited"`, `"india"`) | 1-char fuzzy search produces meaningless matches across 600 rows. Require exact prefix/substring for very short queries (1–2 chars), and treat legal-suffix-only queries carefully instead of pretending one company is "best". |
| **Long & Malicious Inputs** | User pastes a 500–5,000 char paragraph, legal notice, or regex special characters (`[.*+?^$(){}|[\]\\]`) | Never build unescaped `new RegExp(query)` (causes crashes or ReDoS freezes during highlighting!). Escape all regex metacharacters, cap active search-scoring length (e.g., 120–160 chars) while informing the user gracefully, and avoid expensive fuzzy scoring on oversized strings. |
| **Highlight Rendering Bugs** | Highlighting matched text against *normalized* indices while slicing the *original* display string shifts characters and mangles output | Use careful token/substring matching on escaped display strings or map Fuse `indices` only against the exact string stored in that key. Test with punctuation, `&`, and multi-word matches. |
| **CSV & PapaParse Quirks** | UTF-8 BOM (`\uFEFF`), CRLF line endings, quoted commas inside addresses/names, trailing whitespace, empty trailing rows, inconsistent state casing (`Maharashtra` vs `MAHARASHTRA` vs `MH`) or status whitespace | Run PapaParse with `header: true`, `skipEmptyLines: 'greedy'`, `transformHeader` (trim + strip BOM), and `transform` (trim strings). Canonicalize State and Status values for filter facets and log/report any unexpected values during validation. |
| **Duplicate / Near-Twin Entities** | Two companies with nearly identical names (e.g., *"Apex Logistics Pvt Ltd"* vs *"Apex Logistics India Pvt Ltd"*), same name in different states, or one Strike Off and one Active | Always show disambiguating fields side-by-side in the list row (CIN, status badge, state/ROC, incorporation year, former name). Ensure tie-breaking surfaces Active entities sensibly without hiding Strike Off companies when searched directly (lawyers and CAs often *need* struck-off records). |
| **Filter + Query Interaction** | User filters to `Delhi` + `Active`, then searches a company that is `Maharashtra` or `Strike Off` | A naive "No results found" feels broken. Compute unfiltered match count in parallel so the empty state says *"No results in Delhi · Active — **2 matching companies exist** if you clear your filters"* with a one-click button to view them. |
| **Missing / Dirty CSV Fields** | Missing incorporation year, missing old name, missing city/address, malformed dates | Never render `null`, `undefined`, `NaN`, or `Invalid Date`. Use clean conditional rendering or neutral placeholders (`—`). |
| **Next.js SSR / Hydration** | Locale-dependent date formatting (`toLocaleDateString()`), client-only URL param reading (`useSearchParams` requiring `<Suspense>` in Next.js App Router) | Format dates deterministically (fixed locale like `en-IN` or ISO-derived string) and wrap `useSearchParams` consumer properly so `next build` doesn't fail static generation on Vercel. |
| **Mobile & Viewport Layout** | Keyboard opening on iOS/Android pushes sticky headers awkwardly; horizontal overflow from unbroken 21-char CINs or 80-char company names; cramped filter chips | Use `min-w-0` + `break-words` inside flex/grid items, test at `375px` width, ensure `font-size >= 16px` on search input (prevents iOS Safari auto-zoom on focus), and keep filter controls effortless with thumbs. |

---

## 3. Key Architecture Decisions (and Trade-offs)

- **Server-side CSV ingestion → Client-side search engine (over API route / database):**
  - *Why:* 600 records is tiny (~100–250 KB JSON). Parsing and validating once at build/server time and searching in-memory in the browser gives instant keystroke feedback, zero cold-start latency, zero external infrastructure cost, and trivial debugging.
  - *Rejected:* Postgres/Supabase, Elasticsearch, or Next.js API search endpoint per keystroke — unnecessary operational complexity for a static 600-row dataset. (Worth calling out in the interview video: mention the exact threshold — e.g., ~50k–100k+ records — where you *would* move search server-side with Postgres `pg_trgm` / Meilisearch / Typesense.)
- **Layered hybrid matcher (deterministic exact/prefix/normalized rules + Fuse.js):**
  - *Why:* Solves the #1 failure mode of pure Fuse.js apps — exact CIN hits, acronym searches, and old-name priority — while preserving genuine typo tolerance.
- **Keep original display strings separate from normalized search fields:**
  - *Why:* CAs and lawyers care about the exact legal registered name. Never mutate display values for search convenience.
- **URL-synchronized filter/query state (shallow replace):**
  - *Why:* Enables shareable links, back/forward navigation, and zero extra dependencies.

---

## 4. Structured Implementation Plan (~3 hours core + polish & submission)

### Phase 1: Data Audit & Schema Discovery (~20 min)
1. Download and inspect `companies.csv` in full (headers, exact row count, sample rows, null counts, state/status distinct values, old-name delimiter format, ID format, near-twin clusters, spelling quirks).
2. Design the TypeScript schema (`RawCompanyRow`, `CompanyRecord`, `NormalizedSearchDoc`) strictly from the real CSV.
3. Curate a **golden evaluation set** of 20–30 real test queries drawn from the actual CSV: exact name, typoed name (single/double edit), missing suffix, `Pvt Ltd` vs `Private Limited`, old name, typoed old name, exact CIN, hyphenless/typoed CIN, near-twin pair, short acronym, filter-hiding-match case, garbage query, and 500-char query.

### Phase 2: Project Setup & Data Pipeline (~20 min)
1. Scaffold Next.js App Router + TypeScript + Tailwind CSS + Fuse.js + PapaParse (clean strict config, sensible folder structure).
2. Build `lib/data/` loader: PapaParse ingestion with header trimming, BOM stripping, empty-row handling, state/status canonicalization, field normalization, and validation warnings for any unexpected rows.
3. Verify parsed count matches CSV row count with zero silently dropped records.

### Phase 3: Core Search & Ranking Engine (~35 min)
1. Build `lib/search/normalize.ts` (case/punctuation/legal-suffix normalization, abbreviation folding, CIN/ID detection, safe query truncation).
2. Build `lib/search/engine.ts` (layered exact/prefix/old-name/ID + tuned Fuse.js fuzzy scorer, match-reason metadata: `name` | `old_name` | `number`, matched field excerpts, State/Status filter logic, unfiltered match counter, and suggestion fallback for zero-match states).
3. Run the golden evaluation set via a small script/test runner, **inspect real ranking failures**, and tune weights/thresholds based on evidence rather than guesswork. (Document any surprises — great material for the video!)

### Phase 4: UI Architecture & Design System (~50 min)
1. Define restrained design tokens (light surface, slate/navy typography, brand accent, semantic status badges, tabular monospace for CIN/dates, spacing scale).
2. Build modular UI components:
   - Header / hero search shell (clean, trust-focused, FileSure-ready, zero clutter)
   - Search bar with clear button, safe long-input handling, and optional `/` focus shortcut
   - State & Status filter controls (with responsive mobile layout, active filter pills, result counts, one-click reset)
   - Result list/card rows designed for **near-twin disambiguation** (highlighted match text, explicit *"Formerly: ..."* badge/line, status pill, monospace CIN with copy button, state/ROC, inc. year)
   - Company detail drawer/modal (full MCA-style official record view)
   - Empty / zero-match / filter-conflict / error states with actionable recovery buttons and clickable example/suggested queries
3. Wire URL search param sync cleanly inside a `<Suspense>` boundary.

### Phase 5: Hardening, QA & Accessibility (~25 min)
1. Manual + automated testing across:
   - Desktop (`1440px`, `1280px`) and mobile (`375px`, `390px`) viewports
   - All golden search queries (misspelt, old names, near-twins, CINs)
   - Edge inputs: empty, whitespace-only, regex chars (`.*+?[]()`), emoji/unicode, 500-char string
   - Keyboard navigation & focus states, contrast check, `aria-live` announcements
2. Verify `npm run build` and TypeScript/ESLint pass cleanly with zero warnings that break production.

### Phase 6: Deployment & Submission Deliverables (~30+ min)
1. Push to a public GitHub repo with a crisp `README.md` (architecture diagram/summary, data normalization & ranking decisions, how to run locally, live URL).
2. Deploy to **Vercel** (verify public access in an incognito window, test live URL on phone).
3. **Export all AI chats** (including every session you used) as unedited `.md` files into `ai-chats/`, open each file to confirm your full prompts are present, and push.
4. Record your **5–8 minute unscripted walkthrough video** (screen + camera, tracing one query live, explaining decisions, and highlighting a real mistake the AI made + how you caught and fixed it).
5. Submit via the FileSure Send Your Work form before **31 Dec, 11:59 pm IST**.

---

## 5. Immediate Next Step

Before writing any code, download `companies.csv` into the workspace (or share its path/first 20 rows + column summary). Once we inspect the actual schema, row count, old-name format, ID format, and near-twin examples, we can lock in exact normalization rules and proceed to Phase 2.

---

## User (2026-12-30 22:43:44 IST)

Inspect the provided companies.csv thoroughly.

Do not modify the dataset.

Identify:
1. All columns and their data types.
2. Missing and malformed values.
3. Company name patterns.
4. Old name availability and structure.
5. CIN uniqueness and validity.
6. State and company status distributions.
7. Duplicate or near-duplicate company records.
8. Potential search-related challenges.

Provide actual examples from the dataset.

Do not make assumptions where the data does not support them.
Do not write application code yet.

---

## Assistant (2026-12-30 22:45:04 IST)

Here is the full read-only audit of [companies.csv](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/companies.csv). The dataset was not modified, and no application code was written.

**File-level summary:** `61,117` bytes · `600` data rows (`601` LF lines including header, trailing LF) · no UTF-8 BOM · pure ASCII (`0` non-ASCII bytes) · `0` quote characters (`"`) · `0` malformed row lengths.

---

## 1. Columns and Data Types

All `7` columns from the CSV header:

| Column | Observed Type / Format | Non-empty | Unique Values | Observed Range / Values |
|---|---|---:|---:|---|
| `company_number` | `string` (21-char CIN) | 600 / 600 | 600 | `U63241UP2023PTC100000` .. `U33535DL1998PTC182063` |
| `name` | `string` (Title Case ASCII) | 600 / 600 | 424 | Length `20`–`45` chars (avg `33.8`) |
| `old_name` | `string \| empty` (Title Case ASCII) | 90 / 600 | 86 | Length `20`–`37` chars (avg `28.8`) |
| `state` | `string` (enum-like) | 600 / 600 | 10 | Full Indian state/UT names |
| `incorporated` | `string` (`YYYY-MM-DD` ISO date) | 600 / 600 | — | `1985-01-05` to `2024-12-17` (40 years) |
| `status` | `string` (enum-like) | 600 / 600 | 4 | `Active`, `Amalgamated`, `Strike Off`, `Under Liquidation` |
| `paid_up_capital_inr` | integer string (INR, no formatting) | 600 / 600 | — | `200000` (₹2 L) to `49900000` (₹4.99 Cr); median `23300000` (₹2.33 Cr); all multiples of `100000` |

> [!NOTE]
> `paid_up_capital_inr` is present in the CSV and is a very useful tie-breaking / disambiguation field alongside incorporation date and CIN. Conversely, **there are no columns** for city, ROC office, directors, address, LLPIN, or NIC industry description.

---

## 2. Missing and Malformed Values

- **Missing values:** Only `old_name` has empty cells: **`510` empty (`85.0%`)**, **`90` populated (`15.0%`)**. Every other column is `100%` populated.
- **Whitespace / sentinel hygiene:** Across all 7 columns:
  - `0` whitespace-only cells
  - `0` leading or trailing spaces
  - `0` double spaces
  - `0` null-like strings (`null`, `none`, `n/a`, `na`, `-`, `--`, `nil`, `unknown`, `tbd`)
- **Date validity:** All `600` `incorporated` values match `YYYY-MM-DD` and parse as valid calendar dates; `0` future dates (latest is `2024-12-17`).
  - Decade distribution: 1980s (`76`), 1990s (`147`), 2000s (`133`), 2010s (`161`), 2020s (`83`).
- **Numeric validity:** All `600` `paid_up_capital_inr` values are strictly positive base-10 integers; `0` decimals, commas, currency symbols, zeros, or negatives.
- **Data-entry anomalies:** None detected inside the CSV itself. (The dataset is cleanly structured; messiness comes from **name collisions**, **former-name cross-collisions**, **`Pvt Ltd` vs `Private Limited`**, **`(India)` vs `India`**, and user typos.)

---

## 3. Company Name Patterns

Every single `name` follows a strict combinatorial template:

`<Brand> <Sector> [India | (India)] <Private Limited | Limited>`

- **25 distinct brands (1st word):** `Aarohan`, `Bluepeak`, `Chandika`, `Devgiri`, `Everline`, `Falconry`, `Girnar`, `Harbourly`, `Indrayani`, `Jaldhara`, `Kaveriya`, `Lotusfield`, `Manthan`, `Nilgirica`, `Orchidale`, `Parvatiya`, `Quillon`, `Rangoliya`, `Sahyadriya`, `Tarangini`, `Udayan`, `Vasundhra`, `Westbrooke`, `Yashodeep`, `Zephyrus` (frequencies: `15`–`31` each).
- **12 distinct sectors (2nd word):** `Chemicals` (`65`), `Steels` (`61`), `Textiles` (`60`), `Agro` (`54`), `Healthcare` (`53`), `Trading` (`48`), `Packaging` (`48`), `Electricals` (`48`), `Infra` (`47`), `Foods` (`41`), `Software` (`38`), `Logistics` (`37`).
- **Optional geographic token (3rd word, `211` rows / `35.2%`):**
  - `India` — `191` rows (e.g., `Kaveriya Trading India Private Limited`)
  - `(India)` — `20` rows (e.g., `Girnar Infra (India) Limited`, `Indrayani Packaging (India) Private Limited`)
  - Absent — `389` rows (e.g., `Udayan Infra Limited`)
- **Legal suffix:** Only two forms appear in `name`:
  - `Private Limited` — `506` rows (`84.3%`)
  - `Limited` — `94` rows (`15.7%`)
- **Characters & casing:** `0` digits, `0` all-caps names, `0` lowercase-start words, `0` `&` / `-` / `.` / `,` / `/`. The **only** non-alphanumeric characters in `name` are `(` and `)` (`20` pairs, exclusively around `(India)`).
- **Length range:**
  - Shortest: `Udayan Infra Limited` (`20` chars)
  - Longest: `Orchidale Electricals (India) Private Limited` (`45` chars)
- **Edit-distance spacing:** Among the 25 brands, only one pair has Levenshtein distance ≤ 3 (`Aarohan` vs `Manthan`, distance `3`). Zero sector pairs have distance ≤ 3.

---

## 4. Old Name Availability and Structure

- **Coverage:** `90` of `600` rows (`15.0%`) have an `old_name`, distributed evenly across all statuses:
  - `Active`: `48 / 339` (`14.2%`)
  - `Amalgamated`: `15 / 91` (`16.5%`)
  - `Strike Off`: `12 / 85` (`14.1%`)
  - `Under Liquidation`: `15 / 85` (`17.6%`)
- **Single-value, clean structure:**
  - `0` rows contain multi-name separators (`,`, `;`, `|`, `/`, `\n`, `formerly`, `earlier`, `aka`).
  - `0` special characters anywhere in `old_name`.
  - `0` occurrences of `India` or `(India)` in `old_name`.
  - Uses the **same** 25 brands (except `Chandika` appears `0` times in `old_name`) and **same** 12 sectors.
- **Mixed suffix convention inside `old_name` itself (important!):**
  - `Private Limited`: `42` rows (e.g., `Harbourly Electricals Private Limited`)
  - **`Pvt Ltd`: `35` rows (`38.9%` of old names!)** (e.g., `Everline Foods Pvt Ltd`, `Parvatiya Logistics Pvt Ltd`)
  - `Limited`: `13` rows (e.g., `Udayan Healthcare Limited`)
  - Note: `old_name` word counts are strictly `4` words (`77` rows) or `3` words (`13` rows).
- **Relationship to current `name`:**
  - `0` rows have `old_name` identical to current `name` (even ignoring suffix).
  - **Only `1` row** shares the same brand word: `U89543RJ2020PTC122468` (`Nilgirica Electricals Private Limited` ← `Nilgirica Foods Private Limited`). The other `89` changed brand completely.
- **Critical cross-collisions with other companies:**
  - **`30` rows** have an `old_name` that **exactly matches another company's current `name`**, e.g.:
    - `U16488TG1997PTC100685` (`Manthan Logistics Private Limited`, old: `Harbourly Electricals Private Limited`) collides with current `U78609RJ2019PTC145210` (`Harbourly Electricals Private Limited`).
    - `U18346GJ2013PTC126030` (`Nilgirica Agro India Private Limited`, old: `Jaldhara Healthcare Private Limited`) collides with `3` current companies (`U68183UP1994PTC132058`, `U44194RJ1995PTC142881`, `U93293UP1990PTC158225`).
  - **`65` rows** have an `old_name` core (ignoring legal suffix) that matches **another company's current core name** (e.g., `U79530TN2001PTC112330` old: `Parvatiya Agro Pvt Ltd` vs current `U72092WB2015PTC111645` `Parvatiya Agro Private Limited`).
  - **`4` exact duplicate `old_name` values** are shared by two different companies each:
    - `Lotusfield Healthcare Pvt Ltd`: `U95186RJ1992PTC115207` (`Tarangini Foods Private Limited`, RJ, Active) & `U60065GJ2012PTC149868` (`Udayan Packaging Private Limited`, GJ, Under Liquidation)
    - `Indrayani Healthcare Private Limited`: `U24017WB2005PTC127948` (`Jaldhara Trading Private Limited`, WB, Active) & `U28050GJ2000PTC178227` (`Rangoliya Chemicals Private Limited`, GJ, Under Liquidation)
    - `Rangoliya Steels Private Limited`: `U49853GJ1988PTC142196` (`Bluepeak Packaging India Private Limited`, GJ, Active) & `U15726GJ2024PTC157266` (`Lotusfield Agro Private Limited`, GJ, Under Liquidation)
    - `Aarohan Foods Pvt Ltd`: `U86370TN2015PTC152471` (`Yashodeep Foods India Private Limited`, TN, Active) & `U96869UP1985PTC178638` (`Parvatiya Packaging India Private Limited`, UP, Active)

---

## 5. CIN Uniqueness and Validity

- **Uniqueness:** `600` unique values out of `600` rows (also `600` unique after case-folding / stripping). `0` duplicates.
- **Format validity:** `600 / 600` are exactly `21` characters and match the official Indian CIN pattern `^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$`.
- **Internal consistency:**
  - Listing flag: `100%` `U` (Unlisted) — `0` Listed (`L`) companies.
  - Company type code: `PTC` (`506`) ↔ `100%` `Private Limited`; `PLC` (`94`) ↔ `100%` `Limited`. Zero mismatches.
  - Incorporation year (chars 9–12): **`0` mismatches** with `incorporated` column across all `600` rows.
  - State code (chars 7–8): **`0` mismatches** with `state` column across all `600` rows (`DL`, `GJ`, `KA`, `KL`, `MH`, `RJ`, `TG`→`Telangana`, `TN`, `UP`, `WB`).
- **Observed synthetic-generation patterns (purely factual):**
  - The trailing 6 digits increment strictly by `+137` row-by-row: `100000`, `100137`, `100274`, ..., `182063` (`599` consecutive diffs of `137`).
  - The 5-digit industry/NIC segment (chars 2–6) is unique for every row (`600` distinct values), unlike real MCA data where companies in the same sector share NIC codes.

---

## 6. State and Company Status Distributions

### States (`10` unique, fairly balanced)
| State | CIN Code | Count | Share |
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

### Statuses (`4` unique)
| Status | Count | Share |
|---|---|---:|
| `Active` | 339 | 56.5% |
| `Amalgamated` | 91 | 15.2% |
| `Strike Off` | 85 | 14.2% |
| `Under Liquidation` | 85 | 14.2% |

Notice that **`43.5%` of the dataset (`261` rows) is non-Active** — hiding or overly burying non-Active companies would hurt CAs and lawyers doing due diligence.

---

## 7. Duplicate and Near-Duplicate Company Records

Exact duplicate rows (ignoring CIN): **`0`**.  
However, **name-level collisions are pervasive**:

| Collision Type | Groups | Example from `companies.csv` |
|---|---:|---|
| **Exact duplicate `name`** | **132 groups** (`308` rows, `51.3%`) | `Manthan Logistics Private Limited` (`5` rows), `Kaveriya Trading Private Limited` (`5`), `Devgiri Chemicals Private Limited` (`5`), `Vasundhra Chemicals Private Limited` (`5`) |
| **Exact `name` + same `state`** | **28 groups** | `Parvatiya Trading Private Limited` in Karnataka: `U77625KA1992PTC100548` (`1992-08-08`, Active, ₹4.67 Cr) vs `U32060KA1993PTC130414` (`1993-05-17`, Strike Off, ₹40 L) |
| **Exact `name` + same `state` + same `status`** | **8 groups** | `Manthan Logistics Private Limited` in Telangana (both `Active`): `U16488TG1997PTC100685` (`1997-10-23`, ₹4.29 Cr, old: `Harbourly Electricals Private Limited`) vs `U98736TG2000PTC157129` (`2000-12-05`, ₹3.28 Cr, old: `Harbourly Trading Pvt Ltd`) |
| **Exact `name` + same `state` + same incorporation year** | **1 group** | `Everline Agro Private Limited` in Gujarat (`1987`): `U55060GJ1987PTC151649` (`1987-11-18`, Strike Off, ₹3.04 Cr) vs `U97818GJ1987PTC174665` (`1987-05-27`, Under Liquidation, ₹2.95 Cr) |
| **Same core, different legal suffix (`Limited` vs `Private Limited`)** | **44 groups** | `Bluepeak Infra India Limited` (`U26441RJ1988PLC100137`, RJ) vs `Bluepeak Infra India Private Limited` (`U20298TN2003PTC150690`, TN) |
| **`(India)` vs plain `India` twins** | **7 groups** | `Indrayani Packaging (India) Private Limited` (`U89691DL2001PTC106302`, DL, Active) vs `Indrayani Packaging India Private Limited` (`U80723TN2002PTC165623`, TN, Active) |
| **Same `brand + sector` ignoring `India` / `(India)` & suffix** | **174 groups** (`498` rows, `83.0%`) | Largest clusters have **`7` rows**: `manthan logistics` and `yashodeep agro` |

---

## 8. Potential Search-Related Challenges (Directly Evidenced)

1. **Disambiguation is mandatory, not a nice-to-have:** Over half the dataset (`308/600` rows) shares an exact name with at least one other record, and `8` pairs even share **name + state + status**. Result cards *must* surface **CIN, status, state, incorporation date, paid-up capital, and former name** together so users can tell twins apart at a glance (e.g., `Manthan Logistics Private Limited` ×2 Active in Telangana only differ by CIN, date, capital, and old name).
2. **Current-name vs. old-name collision ranking:** Searching `"Harbourly Electricals Private Limited"` or `"Jaldhara Healthcare Private Limited"` matches **both** current companies *and* renamed companies whose `old_name` is that string. Without explicit match-reason badges (*"Matched former name"*) and careful tier ranking (current name above former name, while still keeping former-name hits visible near the top), users can easily pick the wrong legal entity.
3. **`Pvt Ltd` vs `Private Limited` asymmetry:** Current `name` always uses `Private Limited`, while `35` of `90` `old_name` values use `Pvt Ltd` (and users will type either, plus `Pvt. Ltd.` / `Ltd.`). Index-level legal suffix normalization is essential so both query forms match both columns equally well.
4. **Parentheses around `(India)`:** `20` rows contain `(India)` and `7` of those have plain `India` twins. Queries without parentheses (e.g., `"Indrayani Packaging India"`) should cleanly match both `(India)` and `India` variants without scoring penalties.
5. **High-frequency boilerplate words cause Fuse.js noise:** Words like `Private`, `Limited`, `India`, `Pvt`, `Ltd`, and even shared sector words (`Chemicals` appears `65` times) will drown fuzzy matching if Fuse.js weights raw full names naively. Searching a core brand typo (e.g., `"Vasundhara"` → `Vasundhra`, `"Kaverya"` → `Kaveriya`, `"Yashodp"` → `Yashodeep`) must prioritize the brand token over shared suffixes.
6. **Sector-only / generic queries return large clusters:** Searching `"Chemicals"` or `"Private Limited"` matches `65` or `506` rows respectively. Pagination / clear result counts + sorting (e.g., Active first or by relevance then incorporation date) are important, and users need filters to narrow down.
7. **21-character CIN typos & partial lookups:** Every CIN is unique, `21` chars long, and ends in a sequential `+137` number (`100000`–`182063`). Naive Fuse.js fuzzy matching over all `600` CINs can produce noisy digit overlaps on non-CIN queries, while users typing a partial CIN (`100411`, `U91543WB1991`), lowercase CIN, spaces, or a 1-character typo (`O` vs `0`) expect fast, accurate ID matching.
8. **Active vs. historical record visibility:** Because `43.5%` of records are `Amalgamated`, `Strike Off`, or `Under Liquidation`, default search should **not** hide non-Active records, and filters must cleanly separate them (with a clear hint when an active filter hides valid matches).
9. **Test-case goldmine for AI steering & demo:** Note how cleanly built-in examples already exist in the dataset for testing and demoing:
   - Exact + typoed brand: `Vasundhra` (looks like a typo of `Vasundhara` itself!)
   - Old name stored as `Pvt Ltd`: `Everline Foods Private Limited` → should hit `U91543WB1991PTC100411` (`Quillon Agro India Private Limited`, old: `Everline Foods Pvt Ltd`)
   - Cross-colliding old/current name: `Udayan Healthcare Limited` (2 current companies + 1 renamed company `Vasundhra Packaging Limited` + 2 `Private Limited` siblings)
   - Identical `(name, state, status)` twins: `Manthan Logistics Private Limited`, Telangana, Active (`1997` vs `2000`)
   - Same `(name, state, year)` twins: `Everline Agro Private Limited`, Gujarat, `1987`
   - `(India)` vs `India` twin: `Indrayani Packaging India`
   - Duplicate `old_name` across two unrelated companies: `Aarohan Foods Pvt Ltd` (`TN` vs `UP`)

---

## User (2026-12-30 22:46:07 IST)

Evaluate the proposed architecture critically.

We are using Next.js with TypeScript and client-side search
over 600 company records.

Compare possible approaches for:
- Data ingestion
- Name normalization
- Fuzzy matching
- Search ranking
- Filtering
- Performance

Identify unnecessary complexity.

Recommend a minimal but reliable architecture.

Explain trade-offs and wait for my approval before implementation.

---

## Assistant (2026-12-30 22:46:08 IST)

Here is a critical evaluation of the architecture now that we have inspected the actual `companies.csv` (600 clean rows, ~61 KB, 25 brands × 12 sectors, heavy name collisions, 90 `old_name` rows, 10 states, 4 statuses).

---

## 1. Option-by-Option Evaluation

### A. Data Ingestion
| Approach | Pros | Cons | Verdict |
|---|---|---|---|
| **Client `fetch('/companies.csv')` + browser PapaParse** | Simple mental model | Extra network waterfall, loading flash, ships PapaParse to the browser, runtime fetch failure path for static data | **Skip** |
| **Build script → pre-generated `.json` / `.ts`** | Zero CSV parsing at runtime, smallest runtime path | Two sources of truth (`companies.csv` vs generated JSON); easy to forget regenerating if CSV changes during a live interview | **Skip** |
| **Server Component reads `companies.csv` once via PapaParse → passes typed `Company[]` prop** | Single source of truth (`companies.csv` untouched), zero fetch waterfall, zero loading spinner, PapaParse stays server-only (smaller client bundle), auto-updates if CSV changes | Minor Next.js build-time detail: route must stay statically generated (or trace the CSV file in Vercel) | **Pick** |

*Cut:* Defensive multi-name `old_name` splitters, date-format guessing, and currency/BOM repair logic — the audit proved zero malformed rows, zero quotes, zero BOM, and single-value `old_name` strings. Keep only whitespace trimming, strict required-column validation, and clean error reporting if a swapped CSV fails validation.

---

### B. Name Normalization
| Approach | Pros | Cons | Verdict |
|---|---|---|---|
| **No normalization (raw strings)** | Zero code | Fails on `Pvt Ltd` vs `Private Limited` (35 `old_name` rows use `Pvt Ltd`!), `(India)` vs `India`, and user punctuation like `Pvt. Ltd.` / `&` | **Skip** |
| **Heavy NLP (Soundex/Metaphone, stemming, big synonym table)** | Handles esoteric phonetic spellings | Overkill for 25 well-spaced brands (only 1 brand pair within edit distance ≤ 3); adds unpredictable false matches and hard-to-debug behavior | **Skip** |
| **Shared, minimal deterministic normalizer (~25 lines)** | Exact same logic at index time & query time; cleanly strips punctuation (`( ) . , -`), collapses whitespace, folds `&`→`and`, canonicalizes legal suffixes (`pvt ltd`→`private limited`, `ltd`→`limited`), and produces a `core` variant without legal suffix or `india` | Doesn't handle phonetic Hindi/English transliteration (e.g. `Kavery` vs `Kaweri`), which Fuse.js handles well enough for this dataset | **Pick** |

*Key principle:* Never mutate displayed `name` or `old_name`; store normalized fields strictly in the derived search index.

---

### C. Fuzzy Matching
| Approach | Pros | Cons | Verdict |
|---|---|---|---|
| **Raw Fuse.js across all CSV columns** | Fastest to wire up | Breaks on exact/partial CINs, generates digit-noise hits, penalizes late words (`location: 0`), lets `Private Limited` / `India` dominate scores | **Skip** |
| **Custom Levenshtein + n-gram index** | Zero library dependency, full control | Reinvents fuzzy matching unnecessarily when Fuse.js is already in the chosen stack; more code to explain and maintain live | **Skip** |
| **Targeted Fuse.js on `core` fields + explicit CIN matcher** | Uses Fuse.js where it shines (brand/sector typos) while isolating CIN matching from noisy text scoring | Two small match paths (CIN-like vs name-like) — easy to trace and unit-test | **Pick** |

*Specific Fuse.js tuning:* Index `coreName` and `coreOldName` (NOT `Private Limited` / `India`), set `ignoreLocation: true`, `minMatchCharLength: 2`, conservative `threshold` (~`0.35`), and skip fuzzy matching entirely for 1–2 char queries (exact prefix/substring only). For CIN matching, only activate the ID matcher when the query looks ID-like (stripped alphanumeric contains digits, or matches `U`/`L` prefix patterns): exact → prefix/substring → edit-distance ≤ 2 (catches `O`/`0` or single transposed digits).

---

### D. Search Ranking
| Approach | Pros | Cons | Verdict |
|---|---|---|---|
| **Raw Fuse.js float score** | Trivial | Poor disambiguation: exact `old_name` collisions (30 rows!) can tie or beat current names; arbitrary tie order across 5-way exact duplicates | **Skip** |
| **Weighted composite formula (10+ magic floats)** | Fine-grained theoretical control | Hard to reason about, fragile when tweaked live, easy to accidentally break exact-match precedence | **Skip** |
| **5-tier deterministic ranker + simple tie-breaker** | Immediately predictable and easy to trace in an interview; guarantees current names beat old-name collisions while still surfacing old-name hits clearly | Coarse buckets mean tie-breaking rules matter (documented below) | **Pick** |

**Recommended tiers (highest to lowest):**
1. **Exact CIN** (`company_number` matches normalized query)
2. **Partial / prefix / near-typo CIN** (only for ID-like queries)
3. **Exact or prefix current `name`** (exact raw/normalized beats suffix-stripped `core` match)
4. **Exact or prefix `old_name`** (always badged *"Matched former name"*)
5. **Token-all / substring / Fuse.js fuzzy matches** (current-name hits sorted ahead of old-name hits at similar fuzzy quality)

**Tie-breakers inside a tier:** raw/full precision match (so typing `Limited` puts `PLC` above `PTC`, and `(India)` puts `(India)` above `India`) → `Active` before non-`Active` *(tie-breaker only — never hides non-Active!)* → alphabetical `name` → newer `incorporated` date → `company_number`.

---

### E. Filtering
| Approach | Pros | Cons | Verdict |
|---|---|---|---|
| **Fuse.js extended search operators** | Single query call | Fragile escaping, unreadable, cannot report how many matches filters hid | **Skip** |
| **Simple in-memory `filter()` pass after ranking** | ~5 lines of code, `< 0.1 ms` on 600 rows, gives `unfilteredCount` **for free** (powers *"3 matching companies exist if you clear filters"*), and supports live State/Status facet counts | Requires passing both `results` and `unfilteredCount` to the UI | **Pick** |

---

### F. Performance
- **Actual scale:** 600 records = ~`60–75 KB` JSON (~`12–15 KB` gzipped).
- **Fuse index build:** ~`1–3 ms` once inside `useMemo`.
- **Per-keystroke search + rank + filter:** ~`0.5–3 ms` (well under one `16.6 ms` frame).
- **Actual bottleneck (minor):** Rendering all **600 result cards** in the DOM on an empty query.
  - **Fix:** Simple client pagination (`25` or `30` rows initially + *"Show 30 more"* button). Better than virtualization for browser `Ctrl+F`, accessibility, and mobile scroll feel.
- **No debounce spinner needed** — keep typing synchronous; optionally wrap list rendering in `useDeferredValue` only if profiling shows jank on slow mobile hardware.

---

## 2. Unnecessary Complexity to Cut

Explicitly **leave out**:
1. **Backend API routes, database, or external search service** — pure overhead for 600 static records.
2. **Web Workers, IndexedDB, Redux/Zustand, or React Query** — plain React state + `useMemo` handles this effortlessly.
3. **List virtualization libraries** (`react-window` / `react-virtual`) — unnecessary with 30-row progressive pagination.
4. **Heavy NLP / phonetic encoders / synonym maps** — zero evidence of need in `companies.csv`.
5. **Over-engineered dashboards, charts, multi-column sort menus, dark-mode toggle, or auth** — dilutes first-time clarity for CAs/lawyers and distracts from core search excellence.
6. **Speculative data-cleaning layers** for anomalies proven absent (multi-value `old_name`, BOM, dirty dates, LLPIN).
7. **Complex Fuse-index-mapping highlighters** — a ~15-line escaped-token highlighter on display text is safer (zero shifted-index bugs, zero ReDoS risk).

---

## 3. Recommended Minimal Architecture

```text
companies.csv                      # untouched source of truth
src/
  types/company.ts                 # Company, SearchResult, MatchReason, Filters
  lib/
    loadCompanies.ts               # server-only PapaParse loader + validation
    search/
      normalize.ts                 # shared text/suffix/CIN normalization
      engine.ts                    # tiered matcher + tuned Fuse.js + filter/facet logic
  components/
    SearchApp.tsx                  # thin client state shell (query, filters, pagination, URL sync, selected row)
    SearchBar.tsx                  # accessible input, clear button, long-input guard
    FilterBar.tsx                  # State & Status controls + live counts + active chips
    ResultCard.tsx                 # disambiguation-first card (name, old_name badge, status, CIN+copy, state, date, capital)
    CompanyDrawer.tsx              # full record panel/mobile sheet
    EmptyState.tsx                 # empty / no-match / filter-conflict recovery + suggested queries
  app/
    layout.tsx                     # metadata, fonts, shell
    page.tsx                       # static Server Component calling loadCompanies()
scripts/
  eval-search.ts                   # ~20 golden queries against the real CSV (run via Node/tsx)
```

**Data flow (easy to trace live in 30 seconds):**
`companies.csv` → (build time) `loadCompanies()` → `page.tsx` → `SearchApp` → `useMemo` builds search index once → keystroke/filter runs `searchCompanies()` (normalize → CIN/name/old-name tiers + Fuse.js → filter + compute `unfilteredCount`) → paginated `ResultCard[]` + optional `CompanyDrawer`.

---

## 4. Key Trade-offs to Be Ready to Defend

| Choice | What we gain | What we give up (and when to revisit) |
|---|---|---|
| **Static server-loaded JSON → client search** | Instant UX, zero cold starts, zero infra cost, simple debugging | Doesn't scale past ~20k–50k rows (real MCA has millions → switch to Postgres `pg_trgm` / Typesense / Meilisearch API + server pagination). |
| **Static route at build time** | Guaranteed zero runtime FS failures on Vercel, fastest TTFB | Updating CSV requires a rebuild/redeploy (acceptable for static dataset; easy to explain). |
| **Minimal normalizer (no phonetic library)** | Predictable, zero surprising cross-brand matches, readable code | Won't catch extreme phonetic rewrites beyond Fuse.js edit tolerance (e.g., `Kpharma` → `Pharma`). |
| **5-tier ranker instead of pure score** | Current names cleanly beat colliding `old_name`s; CINs always win | Slightly less granular blending between weak exact prefix and strong fuzzy match — easy to tune live if asked. |
| **URL query sync (`useSearchParams` or `history.replaceState`)** | CAs/lawyers can share exact filtered searches | Using `useSearchParams` adds a `<Suspense>` boundary; using `window.history.replaceState` avoids Suspense and works cleanly without extra boilerplate. *(I recommend `replaceState` for simplicity unless you want SSR-hydrated share links — happy to confirm!)* |
| **Progressive pagination (30/page)** | Fast DOM, native `Ctrl+F`, clean mobile scroll | User clicking "Show more" if scanning all 600 rows (fine for search-first UX). |

---

## Ready for Approval

Please confirm if you'd like to proceed with this minimal architecture (and let me know if you prefer any tweaks — e.g., `history.replaceState` vs `useSearchParams` for URL sync, or a side-by-side detail drawer vs inline expandable row on desktop). Once approved, I'll scaffold the project and build step-by-step starting with the data loader, search engine, and golden evaluation script.

---

## User (2026-12-30 22:47:06 IST)

make a PRD.md with all your findings and your proposed plan

---

## Assistant (2026-12-30 22:47:38 IST)

Created [PRD.md](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/PRD.md) containing the complete assignment breakdown, rubric and submission gates, full read-only audit findings from [companies.csv](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/companies.csv) with real examples, the critical architecture evaluation and trade-offs, proposed minimal file structure, the 18-case golden search evaluation set, and the 5-phase implementation plan.

Let me know if you want to adjust anything in the PRD (such as `history.replaceState` vs `useSearchParams` for URL sync, or a side detail drawer vs inline expand on desktop), or approve to start **Phase 1: scaffold & data loader**.

---

## User (2026-12-30 22:50:35 IST)

Check the PRD against the actual CSV. Verify the numbers and examples. Flag anything incorrect.

---

## User (2026-12-30 22:52:26 IST)

continue

---

## Assistant (2026-12-30 22:53:16 IST)

I audited [PRD.md](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/PRD.md) against [companies.csv](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/companies.csv) using a verification script (`126` automated checks + targeted follow-ups). Most numbers and examples check out, **but 2 real errors and 4 precision issues were found** — including a regex bug from the earlier inspection script that undercounted `(India)` cluster collisions.

*(I have not modified `PRD.md` or `companies.csv` yet.)*

---

### Incorrect Claims (Must Fix)

1. **Brand + sector collision stats — [PRD.md](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/PRD.md#L121)**
   - **PRD says:** `174 groups (498 rows / 83.0%)`
   - **Actual CSV:** **`177 groups (517 rows / 86.2%)`** (out of `260` unique brand+sector pairs)
   - **Why it happened:** The earlier inspection script used `\bIndia\b`, which stripped `India` out of `(India)` **but left empty `()` behind** (18 broken keys like `indrayani packaging ()`). Properly stripping `\(India\)` and `India` merges 18 affected clusters — adding 3 new duplicate groups (`aarohan infra`, `everline textiles`, `indrayani packaging`, `westbrooke foods`, etc.) and **19 more affected rows** (`517` vs `498`).
   - *Note:* The two largest clusters (`manthan logistics` and `yashodeep agro`, `7` rows each) are still right.

2. **Estimated JSON payload size — [PRD.md](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/PRD.md#L168)**
   - **PRD says:** `600 rows ≈ 65 KB JSON (~13 KB gzipped)` *(confused CSV size `61 KB` with JSON size)*
   - **Actual CSV serialized as compact JSON:** **`124,043` bytes (~`121 KiB` raw, `16,100` bytes / ~`15.7 KiB` gzipped)** — nearly **2×** larger uncompressed because JSON repeats all 7 property keys on every row. Still tiny for client-side search, but the number was wrong.

---

### Imprecise / Needs Clarification

3. **CIN range notation — [PRD.md](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/PRD.md#L42)**
   - **PRD says:** `U63241UP2023PTC100000 .. U33535DL1998PTC182063`
   - **Reality:** Those are **Row 1 and Row 600 in file order** (matching the trailing sequence `100000`–`182063`), **not** sorted lexicographical min/max (`U10105KL2018PLC137675` .. `U99973WB1988PLC103699`). Label it *"first row .. last row (file order)"*.

4. **`Same core, different legal suffix` count depends on `(India)` folding — [PRD.md](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/PRD.md#L119)**
   - **PRD says:** `44 groups` without stating whether `(India)` is folded to `India`.
   - **Reality:** **`44` groups** if `(India)` stays distinct from `India`; **`46` groups** once `(India)` is folded to `India` (which the normalizer will do). The 2 additional cross-variant groups are:
     - `Lotusfield Chemicals India Private Limited` (`U37497DL2000PTC137949`) vs `Lotusfield Chemicals (India) Limited` (`U79601GJ1996PLC163431`)
     - `Orchidale Electricals India Limited` (`U35223KL2024PLC106439`) vs `Orchidale Electricals (India) Private Limited` (`U21285UP1992PTC156855`)

5. **Shortest name tie — [PRD.md](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/PRD.md#L68)**
   - `Udayan Infra Limited` (`20` chars) is correct, but tied with `Aarohan Agro Limited` (also `20` chars). (`Orchidale Electricals (India) Private Limited` is uniquely longest at `45` chars.)

6. **Golden test expectations understate secondary matches — [PRD.md](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/PRD.md#L244-L246)**
   - `Quillon Agro` + `Maharashtra`: confirmed `0` in MH, and note there are **`5`** unfiltered hits (`4` current names in WB/DL/UP/DL + `1` `old_name`: `U70390KA1988PTC163979`, `Westbrooke Foods (India) Private Limited`, KA).
   - `Harbourly Electricals Private Limited`: confirmed `1` exact current (`U78609RJ2019PTC145210`) + `1` exact old (`U16488TG1997PTC100685`), **plus** `5` additional variant/old-name matches (`2` current `India` variants, `1` current `Limited`, and `2` more old-name hits: `U80635KL2019PTC169733` stored as `Harbourly Electricals Pvt Ltd` and `U24342WB1990PLC180556` stored as `Harbourly Electricals Limited`).

---

### Verified Exact (All Passed)

- **File metadata:** `61,117` bytes, `600` rows, `601` LF lines, `0` CRLF, trailing LF, `0` BOM, `0` non-ASCII, `0` quotes, `0` malformed rows.
- **Schema & cleanliness:** all 7 headers, `old_name` `90` populated / `510` empty / `86` unique / len `20`–`37` avg `28.8`, `name` `424` unique / len `20`–`45` avg `33.8`, dates `1985-01-05`..`2024-12-17` (`40` years, decades `76/147/133/161/83`), capital `200000`..`49900000` (true median `23300000`, all multiples of `100000`), `0` whitespace/nullish anomalies.
- **Patterns:** `25` brands (freq `15`–`31`), `12` sector counts (exact match), `India` `191` / `(India)` `20` / total `211` (`35.2%`), `Private Limited` `506` (`84.3%`) / `Limited` `94` (`15.7%`), `0` LLP/OPC, only 1 brand pair with Levenshtein ≤ 3 (`Aarohan`/`Manthan` = `3`), `0` sector pairs ≤ 3.
- **Old name:** status breakdown (`48/15/12/15`), suffix breakdown (`42` `Private Limited`, `35` `Pvt Ltd` = `38.9%`, `13` `Limited`), `1` same-brand row (`U89543RJ2020PTC122468`), `30` exact cross-matches to another company's current name, `65` core cross-matches, `4` duplicate exact `old_name` pairs (all CINs/states/names verified).
- **CIN:** `600/600` valid regex, `100%` `U`, `506` `PTC` / `94` `PLC`, `600` unique NIC5 segments, trailing `+137` step (`100000`..`182063`).
- **Distributions:** all 10 state counts & percentages, all 4 status counts & percentages (`261` / `43.5%` non-Active).
- **Collision counts & examples:** `132` exact dup groups (`308` rows / `51.3%`), top 4 five-way duplicates, `28` `(name, state)`, `8` `(name, state, status)`, `1` `(name, state, year)` (`Everline Agro Private Limited`, GJ, `1987`), `7` `(India)` vs plain `India` twins, plus all cited CIN examples (`U91543WB1991PTC100411`, `U16488TG1997PTC100685`, `U78609RJ2019PTC145210`, `Parvatiya Trading KA`, `Manthan Logistics TG`, `Bluepeak Infra India`, `Indrayani Packaging India`).

Would you like me to patch those fixes into [PRD.md](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/PRD.md) and start **Phase 1: scaffold & data loader**? *(Also keep this regex catch in mind — it's a concrete, factual example of "what the AI got wrong and how we caught & fixed it" for your walkthrough video.)*

---

## User (2026-12-30 22:55:10 IST)

patch the fixes and Implement the complete FileSure company search application according to `PRD.md`. Use the chosen Next.js, TypeScript, Tailwind, Fuse.js and PapaParse stack. Build all phases: project setup, CSV data loading, search engine, typo and CIN matching, filters, result cards, responsive UI, edge cases and evaluation tests. Keep the CSV unchanged and follow the PRD's architecture. First inspect the existing files and preserve any existing work. Make sensible decisions where needed, test the implementation against the golden queries, fix issues you discover, and run the production build. Don't stop at planning or documentation. Complete the working application and tell me what was implemented, what failed, and what still needs attention. Do not deploy or push anything without asking me first.

---

## Assistant (2026-12-30 22:58:43 IST)

I've patched the 6 audit fixes in [PRD.md](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/PRD.md) and written the project config, data loader, search engine, UI components, `README.md`, and golden evaluation script (`scripts/eval-search.ts`). Waiting for `npm install` to finish so I can run the evaluation suite, typecheck, lint, and production build.

---

## Assistant (2026-12-30 23:01:32 IST)

Running the golden search evaluation caught two real ranking/noise issues: Fuse.js `threshold: 0.36` was returning weak partial hits up to score `0.460` (polluting `"Quillon Agro"` + `"Maharashtra"` and `"Everline Foods Private Limited"`), and `fuzzy_name` ranked unconditionally above `fuzzy_old_name` even when the old-name match was much closer (`0.163` vs `0.435`). I tightened the Fuse score cutoff (`0.28` multi-word / `0.35` single-word) and scored both fuzzy sources together with a small `+0.03` current-name tie-break bias — all **25/25** golden cases now pass cleanly.

Running `typecheck`, `lint`, and `build` now (`tsc --noEmit` already passed with zero errors).

---

## Assistant (2026-12-30 23:03:15 IST)

The 6 audit fixes are patched into [PRD.md](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/PRD.md), and the complete FileSure company search application is built and verified locally. [companies.csv](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/companies.csv) was left untouched (`61,117` bytes). Nothing has been pushed or deployed.

---

### 1. What Was Implemented

- **PRD fixes ([PRD.md](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/PRD.md)):**
  - Brand + sector collision stats corrected to **`177` groups / `517` rows / `86.2%`** (out of `260` pairs)
  - Compact JSON payload corrected to **`~121 KiB` raw / `~15.7 KiB` gzipped**
  - CIN range labeled as **file order** vs lexicographical min/max (`U10105KL2018PLC137675 .. U99973WB1988PLC103699`)
  - Clarified `44` suffix-collision groups (`46` when folding `(India)` → `India`), shortest-name tie (`Aarohan Agro Limited`), `Harbourly Electricals` variants, and `Quillon Agro` (`5` unfiltered hits)
- **Project setup & static data loading:**
  - [package.json](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/package.json), [tsconfig.json](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/tsconfig.json) (`strict: true`, `allowImportingTsExtensions: true`), [next.config.ts](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/next.config.ts), [postcss.config.mjs](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/postcss.config.mjs), [eslint.config.mjs](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/eslint.config.mjs), [.gitignore](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/.gitignore), and [README.md](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/README.md)
  - [src/types/company.ts](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/types/company.ts) — strict domain & search-outcome types
  - [src/lib/loadCompanies.ts](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/lib/loadCompanies.ts) — server-only PapaParse loader with column/CIN/date/status/capital validation (PapaParse is excluded from the client bundle)
  - [src/lib/format.ts](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/lib/format.ts) — timezone-safe `en-IN` date formatter, Indian numbering (`₹ Cr` / `₹ L`), and factual 21-char CIN segment parser
- **Search engine ([src/lib/search/normalize.ts](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/lib/search/normalize.ts), [src/lib/search/engine.ts](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/lib/search/engine.ts)):**
  - Shared normalization (`Pvt Ltd` / `Pvt. Ltd.` ↔ `Private Limited`, `Ltd` ↔ `Limited`, `(India)` ↔ `India`) without mutating display names
  - Isolated CIN matcher (exact → prefix/suffix/substring → `O`/`0` & `I`/`1` confusable fallback → bounded Damerau-Levenshtein for transpositions/typos on length ≥ 10)
  - Separate Fuse.js indexes for current name (`600`) and former name (`90`) with `ignoreLocation: true`, `minMatchCharLength: 2`, `threshold: 0.36`, plus strict score cutoffs (`0.28` multi-word / `0.35` single-word)
  - 5-tier deterministic ranker + precision/`Active`/alphabetical/date/CIN tie-breakers, live cross-facet counts, boilerplate-only exact matching (`India`, `Private Limited`, `Limited`), 120-char scoring cap, and relaxed secondary Fuse pass for *"Did you mean?"* suggestions
- **Responsive UI (`src/components/*`, [src/app/page.tsx](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/app/page.tsx), [src/app/layout.tsx](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/app/layout.tsx), [src/app/globals.css](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/app/globals.css)):**
  - Search-first layout with `/` keyboard shortcut, clear button, quick example chips, and long-input truncation notice
  - Scrollable status pills + State dropdown with live cross-facet counts and removable active filter chips
  - Disambiguation-first `ResultCard` (highlighted official name, status badge with dot + text, prominent *"Matched former name"* / *"CIN match"* / *"Close spelling match"* badges, monospace `tabular-nums` CIN with one-click copy, state, date, capital)
  - `CompanyDrawer` (full record + factual CIN structure breakdown, `Escape`/backdrop close)
  - `EmptyState` distinguishing **filter conflicts** (with unfiltered count + one-click clear) from **true zero matches** (with clickable *"Did you mean?"* suggestions & next steps)
  - URL state sync via `history.replaceState` and 30-row progressive pagination
- **Evaluation harness:** [scripts/eval-search.ts](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/scripts/eval-search.ts) with 25 real golden queries from `companies.csv`.

---

### 2. What Failed During Testing (and Was Fixed)

1. **First run of `npm run eval` failed 2/25 cases and exposed weak-score noise:**
   - **`Evrline Foods Pvt Ltd`:** `fuzzy_name` was hardcoded above `fuzzy_old_name`, so noisy `0.435` current-name hits (`Everline Logistics`, `Kaveriya Foods`) outranked the near-exact `0.163` former-name match (`U91543WB1991PTC100411`).
   - **`Quillon Agro` + `Maharashtra`:** Fuse.js `threshold: 0.36` still returned partial matches up to score `0.460` (`Quillon Packaging`, `Quillon Steels`), preventing the filter-conflict empty state from firing (and similarly polluting `Everline Foods Private Limited` with `30` hits instead of `1`).
   - **Fix:** Added a score cutoff (`0.28` multi-word / `0.35` single-word) and put `fuzzy_name` / `fuzzy_old_name` in the same sub-rank sorted by score with a `+0.03` current-name tie-break bias.
   - **Result:** All **25/25** golden cases now pass (`Everline Foods Private Limited` → `1` hit, `Evrline Foods Pvt Ltd` → `1` hit, `Quillon Agro` + `Maharashtra` → `0 / 5` unfiltered conflict, `Harbourly Electricals Private Limited` → `7` exact hits).
2. **Initial sandboxed `npm install` hung** (no network in sandbox) and was re-run successfully outside the sandbox.
3. **Initial PowerShell `Invoke-WebRequest` smoke probe hit a console-buffer error**; re-run using Node `fetch` against `next start` succeeded (`HTTP 200`, `249,193` bytes, title/real record/`600 records` present, no error markers, no `X-Powered-By` header).

---

### 3. Verification Summary

| Check | Result |
|---|---|
| `npm run eval` (25 golden queries) | **25/25 passed** |
| Extra edge cases (`Indrayani Packaging (India)`, `Manthan Logistcs`, `Harbourly Electricals Pvt Ltd`, `Aarohan`, `India`, `Limited`, whitespace, `Vasundhra Pvt Ltd`, `100`, `Bluepeak Infra (India) Limited`, 520-char input) | All behaved cleanly; **~8.65 ms** avg per search (Node single-threaded benchmark) |
| `npm run typecheck` (`tsc --noEmit`) | **0 errors** |
| `npm run lint` (`eslint .`) | **0 errors, 0 warnings** |
| `npm run build` (`next build`, Next.js `15.5.31`) | **Succeeded** — `○ /` statically prerendered (`21.2 kB` route / `124 kB` First Load JS) |
| Production server smoke test | **HTTP 200**, SSR contains real records and `600 records`, zero error boundaries |

---

### 4. What Still Needs Your Attention

1. **Interactive browser / visual QA (not yet run):** Run `npm run dev` (or `npm start`) and manually inspect laptop (`1280px`+) and mobile (`375px`+) views — check status pill scrolling, drawer behavior, copy-CIN button, URL reload restoration, and highlight contrast. *(Ask me if you'd like me to start the dev server and run a browser check.)*
2. **Minor non-blocking warnings:**
   - `npm run eval` logs Node's `MODULE_TYPELESS_PACKAGE_JSON` warning (harmless; adding `"type": "module"` to `package.json` or renaming the script would silence it).
   - `npm install` flagged `eslint@9.39.5` deprecation and `2` audit advisories (`1 moderate, 1 high` — likely transitive; inspect via `npm audit` before running any force-upgrade).
3. **Submission deliverables (due Thu, 31 Dec 2026 at 11:59 pm IST):**
   - Create and push to a **public GitHub repo** (I have not initialized git, pushed, or deployed).
   - Deploy to **Vercel** and confirm public incognito access on laptop and phone.
   - Export **all unedited AI chat transcripts** as `.md` files into `ai-chats/` and double-check that your full prompts appear inside.
   - Record your **5–10 min unscripted camera + screen walkthrough** (the `\bIndia\b` regex catch in `PRD.md` and the Fuse.js `0.435` vs `0.163` ranking fix above are both real, documented examples you can show).

---

## User (2026-12-30 23:10:39 IST)

Run the application and perform a proper browser-based QA. Check desktop and mobile layouts, all search and filter interactions, result highlighting, CIN copy, drawer, URL restoration and empty states. Fix any issues you find. Also inspect accessibility and run npm audit. Don't deploy or push yet. Give me a final list of verified issues and fixes.

---

## Assistant (2026-12-30 23:11:12 IST)

The production server is running on `http://127.0.0.1:3000`. `npm audit` finished and reported 2 advisories (`1 moderate, 1 high`) from `postcss <= 8.5.22` bundled inside `next@15.5.31` (build-time dependency; the only auto-fix is a breaking upgrade to `next@16.5.3`).

I've delegated the full desktop (`1280×800`) and mobile (`375×812`) interactive QA to the browser tester, and I'm waiting for its report before applying fixes (including a nested-button accessibility issue and low-contrast `slate-400` labels I already spotted in static review).

---

## Assistant (2026-12-30 23:12:28 IST)

The browser QA subagent couldn't connect to Chrome because remote debugging isn't enabled (`DevToolsActivePort` not found at `C:\Users\dhawa\AppData\Local\Google\Chrome\User Data\DevToolsActivePort`).

While waiting, I fixed 7 code-level accessibility, contrast, and mobile issues across `ResultCard`, `CompanyDrawer`, `FilterBar`, `SearchBar`, and `SearchApp` (removing the nested button inside `role="button"`, adding modal focus trapping & return, fixing `text-slate-400` contrast failures, raising mobile `<select>` font size to `16px` to prevent iOS auto-zoom, enlarging mobile touch targets, adding `aria-live` copy announcements, and refining CIN match badges). Waiting for `typecheck`, `lint`, `eval`, and `build` to complete.

---

## Assistant (2026-12-30 23:13:44 IST)

The updated production build is running at `http://127.0.0.1:3000`, and I completed `npm audit` plus a full code-level accessibility/mobile/UX audit — **however, live Chrome browser QA could not start yet because Chrome remote debugging is not enabled.**

---

### 1. Action Needed to Run Live Browser QA

The browser tester stopped with:
> `Could not find DevToolsActivePort for chrome at C:\Users\dhawa\AppData\Local\Google\Chrome\User Data\DevToolsActivePort (ENOENT)`

To let me run the interactive desktop (`1280×800`) and mobile (`375×812`) browser QA:
1. Open **Google Chrome** and go to `chrome://inspect/#remote-debugging`.
2. Enable **remote debugging** so `DevToolsActivePort` is created in `C:\Users\dhawa\AppData\Local\Google\Chrome\User Data\`.
3. Confirm no duplicate Chrome debugging processes are fighting over the port.
4. Reply here (e.g., *"ready"*) and I'll resume the existing browser tester against `http://127.0.0.1:3000`.

---

### 2. Issues Found & Fixed (Static Code & Accessibility Audit)

| # | File | Issue | Fix |
|---|---|---|---|
| 1 | [ResultCard.tsx](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/components/ResultCard.tsx) | **Invalid nested interactive control (WCAG 4.1.2):** Copy CIN `<button>` was nested inside `<article role="button" tabIndex={0}>` | Removed `role="button"`/`tabIndex` from `<article>`; made the company title a stretched `<button>` (`after:inset-0`) so the whole card stays clickable while Copy CIN sits cleanly above it (`relative z-10`) |
| 2 | [CompanyDrawer.tsx](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/components/CompanyDrawer.tsx), [SearchApp.tsx](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/components/SearchApp.tsx) | **Missing modal focus management & focus trap (WCAG 2.4.3):** Focus stayed behind the backdrop on open, `Tab` escaped the modal, and focus didn't return on close | Moves focus to Close button on open, traps `Tab`/`Shift+Tab` inside the drawer, and restores focus to the triggering card button on close |
| 3 | [ResultCard.tsx](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/components/ResultCard.tsx), [SearchBar.tsx](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/components/SearchBar.tsx), [FilterBar.tsx](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/components/FilterBar.tsx), [SearchApp.tsx](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/components/SearchApp.tsx) | **Low color contrast (WCAG 1.4.3):** `text-slate-400` (`2.56:1` on white) used on `<dt>` labels, search placeholder, quick-chip hints, and disabled pills; `text-slate-500` on `#f6f8fb` surface (`4.46:1`) was borderline | Raised labels/placeholders/hints/icons to `text-slate-500` (`4.76:1` on white) and surface text to `text-slate-600`/`700` (`7.08:1`+ on `#f6f8fb`) |
| 4 | [FilterBar.tsx](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/components/FilterBar.tsx) | **iOS Safari auto-zoom risk:** Mobile state `<select>` used `text-sm` (`14px`) | Changed to `text-base sm:text-xs` (`16px` on mobile) |
| 5 | [ResultCard.tsx](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/components/ResultCard.tsx), [FilterBar.tsx](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/components/FilterBar.tsx), [CompanyDrawer.tsx](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/components/CompanyDrawer.tsx) | **Small mobile touch targets:** Copy CIN icon (`24px`), status pills (`36px`), close button (`36px`) | Enlarged mobile targets: Copy CIN `h-8 w-8`, status pills `min-h-[40px]`, state select `min-h-[42px]`, drawer close `h-10 w-10` |
| 6 | [ResultCard.tsx](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/components/ResultCard.tsx), [CompanyDrawer.tsx](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/components/CompanyDrawer.tsx) | **No screen-reader feedback on CIN copy** | Added `role="status"` `sr-only` announcements and dynamic `aria-label` (`Copied CIN …`) |
| 7 | [ResultCard.tsx](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/components/ResultCard.tsx) | **Vague CIN match label** | Distinguished `Exact CIN match`, `Partial CIN match`, and `Close CIN match` (confusable/typo fallback) |
| 8 | [SearchApp.tsx](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/components/SearchApp.tsx) | **Missing results landmark & whitespace URL restore** | Wrapped results in `<section aria-label="Search results">` and guarded URL restore with `if (q.trim())` |

---

### 3. `npm audit` Findings

- **2 advisories (`1 moderate, 1 high`)** — both stem from **`postcss <= 8.5.22`** bundled inside **`next@15.5.31`** (`node_modules/next/node_modules/postcss`):
  - `GHSA-qx2v-qp2m-jg93` (XSS via unescaped `</style>` in CSS stringify output)
  - `GHSA-6g55-p6wh-862q` / `GHSA-fxqj-rqcc-2cmp` / `GHSA-r28c-9q8g-f849` (`sourceMappingURL` arbitrary `.map` read at build time)
- **Risk assessment:** Build-time only; our app builds static CSS we author ourselves and never parses untrusted CSS or user-supplied source maps.
- **Why I did not auto-fix:** `npm audit fix --force` proposes a breaking major upgrade to **`next@16.5.3`**. I left `next@15.5.31` intact to avoid unplanned breaking changes — happy to upgrade later if you want.

---

### 4. Re-Verification After Fixes

- `npm run typecheck` (`tsc --noEmit`): **0 errors**
- `npm run lint` (`eslint .`): **0 errors, 0 warnings**
- `npm run eval`: **25/25 passed**
- `npm run build`: **Succeeded** — `○ /` statically prerendered (`21.5 kB` route / `124 kB` First Load JS)
- Server live at **`http://127.0.0.1:3000`** (ready for browser QA). Nothing has been pushed or deployed.

---

## User (2026-12-30 23:13:16 IST)

Test the app thoroughly for edge cases in search, CIN, typos, duplicate names, old names, filters, invalid inputs and mobile layouts. Find bugs, fix them and rerun all existing tests. Also check performance, accessibility and browser interactions. Share what failed and how you fixed it. Don't claim anything was tested unless you actually tested it.

---

## Assistant (2026-12-30 23:14:57 IST)

Running the comprehensive automated edge-case QA script (`scripts/edge-qa.ts`) against all 600 CINs, all 90 former names, all 30 cross-collisions, realistic CA/typo/security queries, facet invariants, highlight regex safety, and latency percentiles. Waiting for it to finish.

---

## Assistant (2026-12-30 23:15:48 IST)

Applied 5 fixes uncovered by the adversarial edge-case QA:
1. Stripped leading `M/s`, `M/s.`, and `The` honorifics inside `normalizeCore` (`M/s Quillon Agro`, `M/s. Everline Foods Pvt Ltd`, `The Bluepeak Infra India Limited`).
2. Stripped standalone `and` connectors inside `normalizeCore` (`Manthan & Logistics`).
3. Penalized non-`India` rows when the user explicitly types `India` (`Aarohan India`).
4. Raised multi-word Fuse score cutoff slightly from `0.28` → `0.31` to recover `Devigri Chemikals` (`0.293`) without pulling back `Everline Foods` / `Quillon Agro` noise (`0.337+`).
5. Capped Fuse.js & suggestion-pass input length at `60` chars (`MAX_FUZZY_QUERY_LENGTH`) to fix the `154 ms` spike on 5,000-char garbage pastes.

Also corrected the facet assertion in `scripts/edge-qa.ts` and rerunning `eval`, `edge-qa`, `typecheck`, `lint`, and `build` now (`eval` already passed **25/25**).

---

## Assistant (2026-12-30 23:17:22 IST)

Found one subtle regression while reviewing the `eval` output: raising the multi-word Fuse threshold from `0.28` to `0.31` fixed `Devigri Chemikals`, but let `Aarohan Logistics` (`0.293`, edit distance `3` from `Manthan`) leak into exact queries for `"Manthan Logistics Private Limited"` (`7` → `9` unfiltered hits).

I added a clean guard skipping Tier 5 fuzzy guesses when a multi-word query already has exact Tier 3/4 hits, and I'm rerunning `eval`, `edge-qa`, `typecheck`, `lint`, and `build` now (`eval` already passed **25/25**).

---

## Assistant (2026-12-30 23:18:59 IST)

I ran a comprehensive automated edge-case, performance, and SSR QA pass (`scripts/edge-qa.ts` + `npm run eval` + `typecheck` + `lint` + `build` + SSR HTML probe). **Live interactive Chrome browser testing is still NOT tested** — Chrome remote debugging was unavailable earlier (`DevToolsActivePort` not found), so I will not claim click flows, visual mobile layout at `375px`, clipboard behavior, or real-browser URL reload were verified.

---

### 1. What Actually Failed — and How Each Bug Was Fixed

| # | Bug Found | Evidence | Fix Applied |
|---|---|---|---|
| 1 | **154 ms latency spike on long pasted text** | `"x".repeat(5000)` took **`154.22 ms`** and `"Quillon Agro ".repeat(40)` took **`71.56 ms`** (`p95 = 120.41 ms`, `max = 175.35 ms`) because a 120-char string was sent into 4 Fuse.js Bitap passes | Added `MAX_FUZZY_QUERY_LENGTH = 60` in [normalize.ts](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/lib/search/normalize.ts) and skipped Fuse + suggestion fallback above 60 chars in [engine.ts](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/lib/search/engine.ts) → dropped to **`p50 = 1.05 ms`, `p95 = 4.84 ms`, `max = 6.36 ms`** (**27× faster worst-case**) |
| 2 | **Indian honorific prefixes failed (`0` results)** | `"M/s Quillon Agro Private Limited"`, `"M/s. Everline Foods Pvt Ltd"`, and `"The Bluepeak Infra India Limited"` all returned `0` hits | Stripped leading `^(?:m\s+s\|ms\|the)\s+` in `normalizeCore()` without mutating display names |
| 3 | **`"Manthan & Logistics"` returned `0` results** | `&` folded to `"and"`, leaving an unmatched token between brand and sector | Stripped standalone `\s+and\s+` inside `normalizeCore()` |
| 4 | **`"Aarohan India"` ranked non-India companies #1** | `normalizeCore` stripped `india`, so `Aarohan Agro Private Limited` tied and beat `Aarohan Chemicals India Private Limited` | Updated `namePrecisionPenalty()` in [engine.ts](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/lib/search/engine.ts) to penalize rows lacking `india` (`+2`) when the user explicitly types `India` |
| 5 | **Double-typo `"Devigri Chemikals"` returned `0` results** | Scored `0.293`, just above the old `0.28` multi-word Fuse cutoff (it only appeared in *"Did you mean"*) | Raised multi-word Fuse cutoff to `0.31` so `"Devigri Chemikals"` matches directly |
| 6 | **Regression caught after Fix #5: `"Aarohan Logistics"` leaked into `"Manthan Logistics Private Limited"`** | `unfiltered` rose from **`7` → `9`** because `Aarohan` vs `Manthan` (edit distance `3`) scored `0.293` | Added `hasExactMultiWordHit` guard in [engine.ts](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/lib/search/engine.ts) skipping Tier 5 fuzzy guesses when a multi-word query already has exact Tier 3/4 hits → restored `unfiltered=7` while keeping `"Devigri Chemikals"` working |
| 7 | **Test bug in initial `edge-qa.ts` facet assertion** | Asserted `sum(statusCounts) === results.length` when *both* state & status filters were active (cross-facet counts are intentionally scoped only to the *other* filter) | Fixed assertion to check `statusCounts[f.status] === results.length` and `stateCounts[f.state] === results.length` |

*(Plus the 8 static accessibility/contrast/mobile fixes from the previous pass: removed nested `<button>` inside `role="button"` in [ResultCard.tsx](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/components/ResultCard.tsx), added focus trap & return in [CompanyDrawer.tsx](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/src/components/CompanyDrawer.tsx), raised contrast from `slate-400`, raised mobile `<select>` font size to `16px`, enlarged mobile touch targets, and added `sr-only` copy announcements.)*

---

### 2. What Was Actually Tested (Final Run Results)

| Suite / Check | Result |
|---|---|
| `npm run eval` (25 golden queries) | **25/25 passed, 0 failed** |
| [scripts/edge-qa.ts](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/scripts/edge-qa.ts) — **CIN exhaustiveness** | Exact **`600/600`**, spaced/hyphenated lowercase **`600/600`**, 6-digit suffix **`600/600`**, 12-char prefix **`600/600`**, confusable `O`/`0` & `I`/`1` sample **`100/100`**, adjacent transposition sample **`100/100`**, single deletion sample **`100/100`**, `0` `cinFolded` collisions |
| **Old names & collisions** | Exact `old_name` **`90/90`**, suffix-flipped (`Pvt Ltd` ↔ `Private Limited`) **`90/90`**, cross-collisions (current ranked before `old_name`) **`30/30`** |
| **Adversarial & typo inputs** | `0` failures across `M/s`, `M/s.`, `The`, swapped words, extra whitespace/tabs/newlines, `Pvt Ltd`, `Pvt Limited`, `()`, `--- ... ///`, `Harborly Electrcals`, `Westbrook Helthcare`, `Zephirus Logistcs`, `Devigri Chemikals`, `Qulioln Stels` (suggests `Quillon Steels` #1), `Manthan & Logistics`, `Aarohan India`, XSS `<script>`, SQLi `' OR 1=1 --`, emoji + Devanagari, `__proto__`, `constructor`, `MH1991`, invalid CIN, `000000`, `1`, `12` |
| **Formatters & CIN breakdown** | Checked all `600` rows — `0` `NaN`/`undefined`/year mismatches |
| **Facet invariants** | Checked `7` queries × `5` filter combinations — `0` mismatches |
| **Performance** | Index build: **`16.84 ms`** · 120-query latency: **`p50 = 1.05 ms`, `p95 = 4.84 ms`, `max = 6.36 ms`** · hostile highlight regex max: **`2.62 ms`** |
| `npm run typecheck` (`tsc --noEmit`) | **0 errors** |
| `npm run lint` (`eslint .`) | **0 errors, 0 warnings** |
| `npm run build` | **Succeeded** — `○ /` statically prerendered (`21.6 kB` route / `124 kB` First Load JS) |
| **SSR HTML probe** (`next start` on port `3019`, stopped after check) | `STATUS: 200`, `253,587` bytes, `<header>`/`<main>`/`<footer>` present, `aria-label="Search results"` present, `aria-live="polite"` present, `<article role="button">` is **`false`**, `Copy CIN U...` labels present, real record present, no error boundary |

---

### 3. What Was NOT Tested Yet

Because Chrome remote debugging is not enabled on this machine, the following still need a real browser pass (enable `chrome://inspect/#remote-debugging` in Chrome and reply *"ready"* if you want me to run it, or test directly in your browser):
- Visual layout, typography, spacing, and horizontal overflow on `375px` mobile and `1280px`/`1440px` desktop
- Real DOM clicks for `Copy CIN`, `Show 30 more`, status pills horizontal scroll, quick example chips, and `Did you mean` chips
- Drawer open/close animations, backdrop click, `Escape`, focus trap, and focus return in a real browser
- Real browser reload / URL restoration (`/?q=...&state=...&status=...`)
- Computed color contrast & Lighthouse/axe accessibility score in Chrome DevTools

Also still pending from earlier: `npm audit` shows `2` advisories (`1 moderate, 1 high`) from `postcss <= 8.5.22` inside `next@15.5.31` (build-time only; auto-fix requires breaking upgrade to `next@16.5.3`), and nothing has been pushed or deployed. [companies.csv](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/companies.csv) remains untouched.

---

## User (2026-12-30 23:31:39 IST)

Export this entire conversation, including all my prompts and your responses, into a single Markdown file. Preserve the original order and wording without summarising or editing. Save it in the project's `ai-chats/` folder as `filesure-development.md`.
