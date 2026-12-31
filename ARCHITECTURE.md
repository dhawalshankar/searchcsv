# How FileSure Company Search Works

This is a **plain-English guide** to how the app is built and how every part connects. You don't need to know every line of code — just follow the story from top to bottom.

> Looking for setup commands? See [`README.md`](./README.md).  
> Looking for the raw CSV audit and planning notes? See [`PRD.md`](./PRD.md).

---

## 1. The Big Picture (30-Second Version)

Think of the app in **two halves**:

1. **When the app builds (before anyone visits):**
   - It reads `companies.csv` once using **PapaParse**.
   - It checks all 600 rows to make sure no CINs, dates, statuses, or numbers are broken.
   - It sends that clean list to the browser so the page opens instantly.
2. **When you use the page (inside your browser):**
   - There is **no database** and **no backend API call** while you type.
   - A small search helper built on **Fuse.js** + simple rules searches those 600 rows right in memory — usually in **1 millisecond**.
   - Filters, highlighting, copying a CIN, and opening the detail panel all happen instantly.

```mermaid
flowchart LR
  CSV["companies.csv (600 companies)"] --> Read["Read & check CSV once (at build time)"]
  Read --> Browser["Send clean list to your browser"]
  Browser --> Search["Search & rank instantly as you type"]
  Search --> UI["Show cards, filters & detail panel"]
```

---

## 2. Why Searching Indian Companies Is Tricky

Before writing any code, we inspected `companies.csv` and found **three big problems** a basic search would fail on:

![FileSure Dataset Profile & Name Collision Landscape](./docs/images/dataset-profile.svg)

1. **Many companies have the exact same name.**
   - Out of 600 companies, **308 (more than half!)** share an identical name with at least one other company.
   - Some even share the same **name, state, and status** — like two active `Manthan Logistics Private Limited` companies in Telangana.
   - *So every result card shows the CIN, status, state, date, capital, and old name together.*
2. **Old names don't follow the same spelling style.**
   - Current names always write `Private Limited`.
   - **35 out of 90 old names** write `Pvt Ltd` instead (for example, `Everline Foods Pvt Ltd`).
   - *So the search treats `Pvt Ltd` and `Private Limited` as the same thing behind the scenes, while still showing the exact official name on screen.*
3. **One company's old name can be another company's current name.**
   - **30 companies** have an `old_name` that exactly matches a completely different company's current `name`.
   - *So current names always appear above old names, and old-name hits get a clear yellow **"Matched former name"** badge.*

> Also important: **43.5% of the companies (261 rows) are NOT Active** (`Amalgamated`, `Strike Off`, or `Under Liquidation`). We never hide them — lawyers and CAs often need to look up closed companies. Active ones just get a slight tie-break boost when two matches are otherwise equal.

---

## 3. What Happens When You Type a Search

Every keystroke follows this simple path inside `src/lib/search/`:

```mermaid
flowchart TD
  A["You type something in the search box"] --> B{"Is the box empty?"}
  B -- "Yes" --> B1["Show all 600 companies (Active first, A-Z)"]
  B -- "No" --> C["Clean up the text (lowercase, remove extra spaces & symbols)"]
  C --> D{"Does it look like a company number (CIN)?"}
  D -- "Yes" --> D1["Search CINs: exact -> start/end -> typo like O vs 0 -> swapped digits"]
  D -- "No" --> E["Search current names first, then old names, then spelling mistakes (Fuse.js)"]
  B1 --> F["Apply State & Status filters + count matches"]
  D1 --> F
  E --> F
  F --> G{"Are there 0 results?"}
  G -- "Filters hid matches" --> G1["Say: 'N companies match if you clear filters'"]
  G -- "Nothing matches at all" --> G2["Show up to 3 'Did you mean?' suggestions"]
  G -- "Matches found" --> G3["Show 30 cards at a time (+ 'Show more' button)"]
```

### Real Example: Tracing `"Evrline Foods Pvt Ltd"`

![End-to-End Query Traces](./docs/images/query-trace-example.svg)

Watch what happens step by step when someone misspells an old name:

1. **You type:** `Evrline Foods Pvt Ltd` (missing an `e` in `Everline`, and using `Pvt Ltd`).
2. **Cleaning up (`normalize.ts`):** It turns the search into `evrline foods` (it keeps the company's real official name untouched for display).
3. **Finding the match (`engine.ts`):**
   - Exact search finds nothing because `evrline` is spelled wrong.
   - Fuzzy spelling search (**Fuse.js**) checks both current names and old names.
   - It drops weak unrelated guesses (`Everline Logistics`, `Kaveriya Foods`) and keeps the strong match: `Everline Foods Pvt Ltd` (old name of **`Quillon Agro India Private Limited`**).
4. **What you see:** That company shows up **#1**, with an amber **"Matched former name"** badge and `Everline Foods Pvt Ltd` highlighted so you immediately trust why it appeared.

---

## 4. How Results Are Ordered (Priority List)

Best matches always go to the top, in this exact order:

1. **Exact company number (CIN)** — e.g. `U91543WB1991PTC100411`
2. **Partial or slightly mistyped CIN** — e.g. `100411` or `1O0411`
3. **Exact or starting match on current name** — e.g. typing `Harbourly Electricals` puts the current company first
4. **Exact or starting match on old name** — shown right after, with the **"Matched former name"** badge
5. **Reordered words or spelling mistakes** — e.g. `Logistics Manthan` or `Vasundhara` (finds `Vasundhra`)
6. **Browse mode (empty box)** — all 600 companies

If two companies tie at the same level, the app prefers:
1. The closer match to what you actually typed (for example, typing `Limited` puts `Limited` above `Private Limited`, and typing `India` puts `India` companies first).
2. `Active` companies before non-Active ones *(only a tie-breaker — never hides others)*.
3. Alphabetical order, then newer incorporation date, then CIN.

---

## 5. How Company Numbers (CIN) Work

Every Indian company has a unique **21-character CIN**. Here is what each piece means on a real company from our CSV:

![21-Character Indian CIN Anatomy & Fault-Tolerant Matching](./docs/images/cin-structure.svg)

We only run the CIN search when your input actually looks like a number/ID (at least 3 characters with a digit, or a CIN code pattern). That way, typing a normal word never accidentally matches random letters inside a CIN.

When you click any company card, the side panel decodes those 6 parts into plain English — without inventing any data that isn't in `companies.csv`.

---

## 6. How the Files Fit Together

Each file does **one simple job**, so the codebase is easy to read and change:

| File | What it does (in one line) |
|---|---|
| `companies.csv` | The 600-company sample list (never edited). |
| `src/lib/loadCompanies.ts` | Reads `companies.csv` with PapaParse at build time and checks every row is valid. |
| `src/lib/format.ts` | Formats dates (`4 Oct 1991`), Indian money (`₹4.74 Cr`), and decodes the 6 parts of a CIN. |
| `src/lib/search/normalize.ts` | Cleans text for searching (`Pvt Ltd` → `private limited`, strips `M/s`/`The`, `(India)`, handles `O`↔`0`). |
| `src/lib/search/engine.ts` | The brain: builds Fuse.js indexes, ranks matches 1–6, runs filters, counts options, and makes suggestions. |
| `src/components/SearchApp.tsx` | Holds the page state (search box, filters, page count, open drawer, and browser URL). |
| `src/components/SearchBar.tsx` | The big search box, `/` shortcut, Clear button, and sample chips. |
| `src/components/FilterBar.tsx` | The Status buttons, State dropdown, live counts, and Reset button. |
| `src/components/ResultCard.tsx` | One company card with all details, match badges, highlighted text, and Copy CIN button. |
| `src/components/CompanyDrawer.tsx` | The slide-out detail panel when you click a company (closes with `Escape` or clicking outside). |
| `src/components/EmptyState.tsx` | What you see when filters hide matches, or when nothing matches at all. |
| `src/app/page.tsx` | Loads the CSV on the server and hands it to `SearchApp`. |
| `scripts/eval-search.ts` | 25 real search tests that check exact CINs, typos, old names, duplicates, and weird inputs. |
| `scripts/edge-qa.ts` | Deep automated test over all 600 CINs, all 90 old names, all 30 collisions, and speed. |

---

## 7. Smart Choices We Made (and What We Skipped)

| Choice | Why we did it | What we skipped |
|---|---|---|
| **Search in the browser (no database)** | 600 rows is tiny (~16 KB compressed). Searches happen in ~1 ms with zero server lag. | Postgres, Elasticsearch, API routes (overkill for 600 rows). |
| **Read CSV at build time** | `companies.csv` stays the single source of truth and PapaParse doesn't slow down the browser. | Fetching the CSV in the browser on every load. |
| **Mix simple rules + Fuse.js** | Rules nail exact CINs and old-name priority; Fuse.js nails spelling mistakes. | Using raw Fuse.js for everything (it fails on CINs and mixes up priorities). |
| **Show 30 cards + "Show more"** | Keeps the page fast on phones while letting browser `Ctrl+F` still work nicely. | Complex virtual scrolling libraries or dumping all 600 cards at once. |

---

## 8. Real Problems We Caught & Fixed

These are actual bugs caught by testing — great to remember when explaining the project:

1. **Weak fuzzy matches beat a great old-name match:** On our first test run, searching `"Evrline Foods Pvt Ltd"` put unrelated companies (`Everline Logistics`, `Kaveriya Foods`) above the actual old-name match. **Fix:** We cut off weak Fuse.js scores and stopped putting current names automatically above much closer old names.
2. **Pasting 5,000 characters made search slow (154 ms):** Sending a giant pasted string into Fuse.js slowed things down. **Fix:** We capped fuzzy matching at 60 characters, bringing the worst-case time down to **6 ms** (over 25× faster).
3. **`M/s`, `The`, and `&` returned zero results:** Queries like `"M/s Quillon Agro"` or `"Manthan & Logistics"` failed. **Fix:** We ignore leading `M/s`/`The` and standalone `and` when comparing names.
4. **An accessibility bug on result cards:** The Copy CIN button was nested inside a clickable card wrapper (confusing for screen readers). **Fix:** Turned only the company name into the card's button (stretched across the card with CSS) so the Copy CIN button sits cleanly next to it, and added proper keyboard focus trapping to the detail panel.

---

## 9. What If We Had 10 Million Companies?

Client-side search works great up to roughly **10,000–50,000 companies**. For the real MCA database (millions of companies), we wouldn't send the whole list to the browser — we would move the search logic behind a server API using **PostgreSQL** or **Typesense / Meilisearch**. Because the UI already expects one simple result shape from `engine.ts`, almost none of the UI components would need to change.

---

## 10. Quick Cheat Sheet (If You Need to Change Something Live)

- **Change how forgiving typo matching is:** Edit the Fuse cutoffs in `src/lib/search/engine.ts`.
- **Change how many cards load per click:** Edit `PAGE_SIZE = 30` in `src/components/SearchApp.tsx`.
- **Add a new filter (like year or capital):** Add it to `SearchFilters` in `src/types/company.ts`, filter it in `engine.ts`, and add the dropdown/pill in `src/components/FilterBar.tsx`.
- **Add a new test case:** Add an entry to `CASES` in `scripts/eval-search.ts` and run `npm run eval`.
