# FileSure Company Search

A simple, fast search page for finding Indian companies from a list of **600 made-up companies** (`companies.csv`).

People rarely type a company's exact official name. You might spell a word wrong, type an old name, write `Pvt Ltd` instead of `Private Limited`, or only remember the last 6 digits of the company number (CIN). This app finds the right company anyway — and shows enough details to tell two similar companies apart.

---

## What It Does

- **Finds companies even with mistakes:** Spelling errors (`Vasundhara` → `Vasundhra`), short forms (`Pvt Ltd` ↔ `Private Limited`), missing or swapped words (`Logistics Manthan`), or extra prefixes like `M/s` and `The`.
- **Searches old names too:** Clearly marks results with an amber **"Matched former name"** badge so you know why a company showed up.
- **Searches company numbers (CIN):** Works with full numbers, lowercase or spaces, just the last 6 digits (`100411`), or small typos (like typing `O` instead of `0`).
- **Helps tell similar companies apart:** Every card shows the **registered name**, **status**, **old name** (if any), **CIN** (with a Copy button), **state**, **incorporation date**, and **paid-up capital**. Click any card to see the full details.
- **Filters by State and Status:** Filter across all 10 states and 4 statuses (`Active`, `Amalgamated`, `Under Liquidation`, `Strike Off`) — with live counts next to each option.
- **Helpful when nothing matches:** If your filters are hiding matches, it tells you how many exist and gives a one-click button to clear them. If nothing matches at all, it suggests close spellings to try instead.
- **Shareable links:** Your search and filters stay in the browser URL so you can copy and send the link to someone else.

---

## How It Works (in 10 Seconds)

![FileSure Company Search System Architecture](./docs/images/architecture-overview.svg)

1. When the app is built, the server reads `companies.csv` **once** and checks every row is valid.
2. All 600 companies are sent straight to the browser — there is no database and no slow server call on every keystroke.
3. When you type, the app cleans up your text, checks for a company number or name match, ranks the best matches at the top, and updates the results in about **1 millisecond**.

Want the full plain-English walkthrough with diagrams? Read **[ARCHITECTURE.md](./ARCHITECTURE.md)**.

---

## Try These Searches

| What to type | What it tests |
|---|---|
| `Vasundhara` | Spelling mistake (finds `Vasundhra`) |
| `Everline Foods Private Limited` | Old name stored as `Everline Foods Pvt Ltd` |
| `U91543WB1991PTC100411` | Exact 21-character company number (CIN) |
| `U91543WB1991PTC1O0411` | Typo in CIN (letter `O` instead of number `0`) |
| `Harbourly Electricals Private Limited` | Same name used as a current name AND another company's old name |
| `Manthan Logistics` + `Telangana` + `Active` | Two very similar active companies in the same state |
| `Quillon Agro` + `Maharashtra` | Active filter hiding 5 matching companies in other states |
| `Vasundhxxx` | No match — shows clickable "Did you mean?" suggestions |

---

## Run It on Your Computer

```bash
npm install
npm run dev
```

Open **http://localhost:3000** in your browser.

### Run Checks & Build

```bash
npm run eval       # Runs 25 real search tests (25/25 passing)
npm run typecheck  # Checks TypeScript types (0 errors)
npm run lint       # Checks code style (0 errors)
npm run build      # Builds the production app
```

---

## Project Files

- **[`ARCHITECTURE.md`](./ARCHITECTURE.md)** — Plain-English guide to how the code works, with diagrams and real examples.
- **[`PRD.md`](./PRD.md)** — Original requirements, full CSV audit, and design decisions.
- **[`companies.csv`](./companies.csv)** — The 600-company dataset (unchanged).
- **[`src/`](./src/)** — The Next.js app, search engine, and UI components.
- **[`scripts/`](./scripts/)** — Automated test scripts (`eval-search.ts` and `edge-qa.ts`).
- **[`ai-chats/filesure-development.md`](./ai-chats/filesure-development.md)** — Unedited chat log of how this was built.

---

## Tech Stack

**Next.js (App Router)** · **TypeScript** · **Tailwind CSS** · **Fuse.js** (fuzzy spelling match) · **PapaParse** (CSV reader)
