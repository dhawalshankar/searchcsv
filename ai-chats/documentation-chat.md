# FileSure Company Search — Documentation Chat Export

> Exported verbatim from the raw Antigravity conversation transcript (`transcript_full.jsonl`, turns covering `ARCHITECTURE.md` and `README.md` creation and plain-English rewrite). Original order and wording are preserved without summarizing or editing. Internal tool calls, thinking traces, and system notifications are omitted.

---

## User (2026-12-31 13:44:28 IST)

explain all these things put a file of architecture.md, update readme.md with proper architecture etc and code understanding with relevant references imgs and deep understanding deep dive.

---

## User (2026-12-31 13:46:50 IST)

you can use mermaid diagrams etc

---

## User (2026-12-31 13:47:28 IST)

push mat krna 

---

## Assistant (2026-12-31 13:48:02 IST)

Nothing has been pushed or deployed — all changes are strictly local.

### What Was Created & Updated

1. **[ARCHITECTURE.md](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/ARCHITECTURE.md)** (`419` lines) — Complete engineering deep dive with **4 Mermaid diagrams** (`flowchart LR` module graph, `sequenceDiagram` for `"Evrline Foods Pvt Ltd"`, `flowchart TD` decision tree inside `engine.search`, and `stateDiagram-v2` UI state flow) and **5 embedded SVG reference diagrams**:
   - System overview (`companies.csv` → server-only PapaParse → static RSC → client `useMemo` search engine → UI)
   - Decisions made & rejected alternatives
   - Dataset profile & why `51.3%` duplicate names / `38.9%` `Pvt Ltd` old names / `30` cross-collisions shaped the design
   - Normalization rules (`normalizeText`, `normalizeFull`, `normalizeCore`, `normalizeCin`, `foldCinConfusables`, `damerauLevenshtein`)
   - 4 Fuse.js indexes, exact 5-tier + `subRank` table, tie-breakers, and single-pass cross-facet counting
   - 21-character Indian CIN anatomy & fault-tolerant matching
   - Real end-to-end query traces (`"Evrline Foods Pvt Ltd"` and `"Harbourly Electricals Private Limited"`)
   - UI component roles & accessibility practices (stretched card button, focus trap/return, contrast, touch targets)
   - Real bugs found & fixed (all 8 documented with evidence)
   - Verified benchmarks, open items, scaling path (`600` → millions of MCA records), and a **live-interview quick-change playbook**

2. **[README.md](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/README.md)** (`158` lines) — Rewritten as a clean, visual entry point with embedded SVG diagrams, 1 Mermaid overview diagram, updated accurate numbers (`p50 = 1.05 ms`, `p95 = 4.84 ms`, `max = 6.36 ms`, `0.31`/`0.35` cutoffs, `MAX_FUZZY_QUERY_LENGTH = 60`, `hasExactMultiWordHit`), complete codebase map, verification commands (`eval-search.ts` + `edge-qa.ts`), and direct links to `ARCHITECTURE.md`, `PRD.md`, and `ai-chats/filesure-development.md`.

3. **5 Vector Reference Diagrams (`docs/images/`)** — Crisp at any zoom on GitHub & VS Code, built strictly from verified code and CSV data:
   - [architecture-overview.svg](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/docs/images/architecture-overview.svg)
   - [search-pipeline.svg](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/docs/images/search-pipeline.svg)
   - [dataset-profile.svg](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/docs/images/dataset-profile.svg)
   - [cin-structure.svg](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/docs/images/cin-structure.svg)
   - [query-trace-example.svg](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/docs/images/query-trace-example.svg)

### Verification Run
- All **5 SVGs** parsed as valid XML with zero errors.
- **0 broken local links or image references** across `README.md` and `ARCHITECTURE.md`.
- All Markdown code fences balanced (`8` even fences in each file; `1` Mermaid block in `README.md`, `4` in `ARCHITECTURE.md`).
- Trace A & Trace B exact outputs and scores verified directly against `engine.ts` (`#1` `U78609RJ2019PTC145210`, `#5` `U16488TG1997PTC100685`, `0.163 + 0.03 = 0.193`).
- [companies.csv](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/companies.csv) untouched (`61,117` bytes).

*(Quick reminder before tonight's **11:59 pm IST** deadline: if you want today's messages included in `ai-chats/filesure-development.md`, we can re-export that transcript before you push.)*

---

## User (2026-12-31 15:42:45 IST)

architecture and readme markdowns are very confusing and a normal human being will never be able to understand this

---

## Assistant (2026-12-31 15:43:21 IST)

You're right — the previous versions had too much jargon, dense tables, and repeated diagrams. I rewrote both in **plain, everyday English** so anyone can understand them quickly:

- **[README.md](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/README.md)** — cut down to **81 lines**: what the app does, a single 10-second overview picture, example searches you can try, and how to run it locally.
- **[ARCHITECTURE.md](file:///c:/Users/dhawa/OneDrive/Desktop/code/filesure/ARCHITECTURE.md)** — cut from `419` down to **178 lines**: reads like a simple walkthrough from start to finish with 2 easy Mermaid diagrams (`flowchart LR` big picture + `flowchart TD` what happens when you type), one real example traced step by step (`"Evrline Foods Pvt Ltd"`), a plain 1–6 priority list instead of dense score tables, one-line file roles, 4 real bugs caught & fixed, and a short live-edit cheat sheet.

Verified with zero broken links/images and balanced Markdown/Mermaid fences. Nothing was pushed or deployed.
