import fs from "node:fs";
import path from "node:path";
import Papa from "papaparse";
import type { Company, CompanyStatus } from "../src/types/company.ts";
import { createSearchEngine } from "../src/lib/search/engine.ts";
import {
  escapeRegExp,
  extractHighlightTokens,
  foldCinConfusables,
  normalizeCin,
} from "../src/lib/search/normalize.ts";
import {
  formatCapitalFull,
  formatCapitalShort,
  formatDate,
  parseCinBreakdown,
} from "../src/lib/format.ts";

const csvPath = path.join(process.cwd(), "companies.csv");
const rawCsv = fs.readFileSync(csvPath, "utf-8");
const parsed = Papa.parse<Record<string, string>>(rawCsv, {
  header: true,
  skipEmptyLines: "greedy",
  transformHeader: (h) => h.trim(),
  transform: (v) => v.trim(),
});

const companies: Company[] = parsed.data.map((r) => ({
  companyNumber: r.company_number,
  name: r.name,
  oldName: r.old_name || null,
  state: r.state,
  incorporated: r.incorporated,
  status: r.status as CompanyStatus,
  paidUpCapitalInr: Number(r.paid_up_capital_inr),
}));

const tBuildStart = performance.now();
const engine = createSearchEngine(companies);
const buildMs = performance.now() - tBuildStart;

const failures: Array<{ category: string; detail: string }> = [];
function fail(category: string, detail: string) {
  failures.push({ category, detail });
}

// 1. Formatters & CIN breakdown on ALL 600 companies
for (const c of companies) {
  const d = formatDate(c.incorporated);
  const cs = formatCapitalShort(c.paidUpCapitalInr);
  const cf = formatCapitalFull(c.paidUpCapitalInr);
  const bd = parseCinBreakdown(c.companyNumber);
  if (!d || d.includes("NaN") || d.includes("undefined")) {
    fail("format", `Bad date for ${c.companyNumber}: ${d}`);
  }
  if (!cs.startsWith("₹") || cs.includes("NaN")) {
    fail("format", `Bad short capital for ${c.companyNumber}: ${cs}`);
  }
  if (!cf.startsWith("₹") || cf.includes("NaN")) {
    fail("format", `Bad full capital for ${c.companyNumber}: ${cf}`);
  }
  if (!bd || bd.incorporationYear !== c.incorporated.slice(0, 4)) {
    fail("format", `Bad CIN breakdown for ${c.companyNumber}: ${JSON.stringify(bd)}`);
  }
}

// 2. CIN exhaustiveness: ALL 600 exact, spaced/hyphenated, suffix-6, prefix-12, confusable uniqueness
const foldedMap = new Map<string, string[]>();
for (const c of companies) {
  const f = foldCinConfusables(normalizeCin(c.companyNumber));
  const list = foldedMap.get(f) ?? [];
  list.push(c.companyNumber);
  foldedMap.set(f, list);
}
for (const [f, list] of foldedMap) {
  if (list.length > 1) {
    fail("cin", `cinFolded collision on ${f}: ${list.join(", ")}`);
  }
}

let cinExactPass = 0;
let cinFormattedPass = 0;
let cinSuffix6Pass = 0;
let cinPrefix12Pass = 0;
let cinConfusablePass = 0;
let cinTransposedPass = 0;
let cinDeleted1Pass = 0;

for (let i = 0; i < companies.length; i++) {
  const cin = companies[i].companyNumber;

  const exact = engine.search(cin, { state: "", status: "" });
  if (exact.results[0]?.company.companyNumber === cin && exact.results[0]?.reason === "exact_cin") {
    cinExactPass++;
  } else {
    fail("cin-exact", `${cin} -> ${exact.results[0]?.company.companyNumber} (${exact.results[0]?.reason})`);
  }

  const formatted = `${cin.slice(0, 6).toLowerCase()}-${cin.slice(6, 8)} ${cin.slice(8, 12)}-${cin.slice(12, 15)} ${cin.slice(15)}`;
  const fmtOut = engine.search(formatted, { state: "", status: "" });
  if (fmtOut.results[0]?.company.companyNumber === cin) cinFormattedPass++;
  else fail("cin-formatted", `${formatted} -> ${fmtOut.results[0]?.company.companyNumber}`);

  const suf6 = cin.slice(-6);
  const sufOut = engine.search(suf6, { state: "", status: "" });
  if (sufOut.results[0]?.company.companyNumber === cin) cinSuffix6Pass++;
  else fail("cin-suffix6", `${suf6} -> ${sufOut.results[0]?.company.companyNumber}`);

  const pre12 = cin.slice(0, 12);
  const preOut = engine.search(pre12, { state: "", status: "" });
  if (preOut.results.some((r) => r.company.companyNumber === cin)) cinPrefix12Pass++;
  else fail("cin-prefix12", `${pre12} missed ${cin}`);

  // Sample 100 CINs for confusable O/0, transposition, single deletion
  if (i % 6 === 0) {
    const conf = cin.slice(0, 15) + cin.slice(15).replace("0", "O").replace("1", "I");
    const confOut = engine.search(conf, { state: "", status: "" });
    if (confOut.results[0]?.company.companyNumber === cin) cinConfusablePass++;
    else fail("cin-confusable", `${conf} -> ${confOut.results[0]?.company.companyNumber}`);

    // Adjacent transposition in last 6 digits
    const trans = cin.slice(0, 18) + cin[19] + cin[18] + cin[20];
    const transOut = engine.search(trans, { state: "", status: "" });
    if (transOut.results.some((r) => r.company.companyNumber === cin)) cinTransposedPass++;
    else fail("cin-transposed", `${trans} missed ${cin}`);

    // Single deleted char (20 chars)
    const del = cin.slice(0, 17) + cin.slice(18);
    const delOut = engine.search(del, { state: "", status: "" });
    if (delOut.results.some((r) => r.company.companyNumber === cin)) cinDeleted1Pass++;
    else fail("cin-deleted1", `${del} missed ${cin}`);
  }
}

// 3. ALL 90 old_name records must be found with matchedField === "old_name"
let oldExactPass = 0;
let oldPvtAltPass = 0;
const oldRows = companies.filter((c) => c.oldName !== null);
for (const c of oldRows) {
  const old = c.oldName!;
  const o = engine.search(old, { state: "", status: "" });
  const hit = o.results.find((r) => r.company.companyNumber === c.companyNumber);
  if (hit && hit.matchedField === "old_name") oldExactPass++;
  else fail("old-exact", `${c.companyNumber} old="${old}" hit=${hit ? hit.matchedField : "MISSING"}`);

  // Flip Pvt Ltd <-> Private Limited
  const flipped = old.includes("Pvt Ltd")
    ? old.replace("Pvt Ltd", "Private Limited")
    : old.includes("Private Limited")
      ? old.replace("Private Limited", "Pvt. Ltd.")
      : old.replace("Limited", "Ltd.");
  const o2 = engine.search(flipped, { state: "", status: "" });
  const hit2 = o2.results.find((r) => r.company.companyNumber === c.companyNumber);
  if (hit2 && hit2.matchedField === "old_name") oldPvtAltPass++;
  else fail("old-suffix-flip", `${c.companyNumber} query="${flipped}" hit=${hit2 ? hit2.matchedField : "MISSING"}`);
}

// 4. ALL 30 cross-colliding old_name vs current name: current MUST rank before old_name
let crossCollidePass = 0;
const curByName = new Map<string, Company[]>();
for (const c of companies) {
  const list = curByName.get(c.name) ?? [];
  list.push(c);
  curByName.set(c.name, list);
}
for (const c of oldRows) {
  const curPeers = curByName.get(c.oldName!);
  if (!curPeers || curPeers.length === 0) continue;
  const o = engine.search(c.oldName!, { state: "", status: "" });
  const firstOldIdx = o.results.findIndex((r) => r.matchedField === "old_name");
  const lastExactCurIdx = o.results.reduce(
    (acc, r, idx) => (r.company.name === c.oldName && r.matchedField === "name" ? idx : acc),
    -1
  );
  if (lastExactCurIdx !== -1 && firstOldIdx > lastExactCurIdx) {
    crossCollidePass++;
  } else {
    fail("cross-collision", `old="${c.oldName}" lastExactCurIdx=${lastExactCurIdx} firstOldIdx=${firstOldIdx}`);
  }
}

// 5. Realistic Indian CA / business owner queries & tricky naming variations
const trickyQueries: Array<{ q: string; expectLabel: string; check: (o: ReturnType<typeof engine.search>) => boolean }> = [
  {
    q: "M/s Quillon Agro Private Limited",
    expectLabel: "M/s prefix should still find Quillon Agro",
    check: (o) => o.results.some((r) => r.company.name.startsWith("Quillon Agro")),
  },
  {
    q: "M/s. Everline Foods Pvt Ltd",
    expectLabel: "M/s. prefix on old name should find U91543WB1991PTC100411",
    check: (o) => o.results[0]?.company.companyNumber === "U91543WB1991PTC100411",
  },
  {
    q: "The Bluepeak Infra India Limited",
    expectLabel: "Leading 'The' should still find Bluepeak Infra",
    check: (o) => o.results.some((r) => r.company.name.startsWith("Bluepeak Infra")),
  },
  {
    q: "Logistics Manthan",
    expectLabel: "Swapped word order finds Manthan Logistics",
    check: (o) => o.results.length >= 7 && o.results[0]?.company.name.includes("Manthan Logistics"),
  },
  {
    q: "India Packaging Indrayani",
    expectLabel: "Swapped 3 words finds both Indrayani Packaging twins",
    check: (o) => {
      const top2 = new Set(o.results.slice(0, 2).map((r) => r.company.companyNumber));
      return top2.has("U89691DL2001PTC106302") && top2.has("U80723TN2002PTC165623");
    },
  },
  {
    q: "Indrayani Packaging (India) Pvt. Ltd.",
    expectLabel: "Punctuated (India) Pvt. Ltd. ranks (India) #1",
    check: (o) => o.results[0]?.company.companyNumber === "U89691DL2001PTC106302",
  },
  {
    q: "Manthan    Logistics\n\tPrivate Limited",
    expectLabel: "Extra whitespace/tabs/newlines normalized",
    check: (o) => o.results.length >= 5 && o.results[0]?.company.name === "Manthan Logistics Private Limited",
  },
  {
    q: "Pvt Ltd",
    expectLabel: "Boilerplate 'Pvt Ltd' matches Private Limited companies",
    check: (o) => o.queryMeta.hasOnlyBoilerplate && o.results.length >= 506,
  },
  {
    q: "Pvt Limited",
    expectLabel: "Mixed boilerplate 'Pvt Limited' handled cleanly",
    check: (o) => o.queryMeta.hasOnlyBoilerplate && o.results.length >= 506,
  },
  {
    q: "()",
    expectLabel: "Empty parens returns safe empty or browse (no crash)",
    check: (o) => o.results.length === 600 || o.results.length === 0,
  },
  {
    q: "--- ... ///",
    expectLabel: "Punctuation-only returns safe state (no crash)",
    check: (o) => o.results.length === 0 || o.queryMeta.isEmpty,
  },
  {
    q: "Harborly Electrcals",
    expectLabel: "US spelling + typo matches Harbourly Electricals",
    check: (o) => o.results.length > 0 && o.results[0]?.company.name.startsWith("Harbourly Electricals"),
  },
  {
    q: "Westbrook Helthcare",
    expectLabel: "Missing trailing e + sector typo matches Westbrooke Healthcare",
    check: (o) => o.results.length > 0 && o.results[0]?.company.name.startsWith("Westbrooke Healthcare"),
  },
  {
    q: "Zephirus Logistcs",
    expectLabel: "Double typo matches Zephyrus Logistics",
    check: (o) => o.results.length > 0 && o.results[0]?.company.name.startsWith("Zephyrus Logistics"),
  },
  {
    q: "Devigri Chemikals",
    expectLabel: "Transposition + k typo matches Devgiri Chemicals",
    check: (o) => o.results.length > 0 && o.results[0]?.company.name.startsWith("Devgiri Chemicals"),
  },
  {
    q: "Qulioln Stels",
    expectLabel: "Heavy double typo suggests Quillon Steels #1 (or matches directly)",
    check: (o) =>
      o.results[0]?.company.name.startsWith("Quillon Steels") ||
      o.queryMeta.suggestions[0] === "Quillon Steels",
  },
  {
    q: "Manthan & Logistics",
    expectLabel: "Ampersand between brand and sector",
    check: (o) => o.results.some((r) => r.company.name.startsWith("Manthan Logistics")),
  },
  {
    q: "Aarohan India",
    expectLabel: "Brand + India without sector finds Aarohan India companies",
    check: (o) => o.results.length > 0 && o.results[0]?.company.name.includes("Aarohan") && o.results[0]?.company.name.includes("India"),
  },
  {
    q: "<script>alert(1)</script>",
    expectLabel: "XSS payload returns 0 safely",
    check: (o) => o.results.length === 0,
  },
  {
    q: "' OR 1=1 --",
    expectLabel: "SQLi payload returns 0 safely",
    check: (o) => o.results.length === 0,
  },
  {
    q: "🏢 वसुंधरा",
    expectLabel: "Emoji + Devanagari returns 0 safely",
    check: (o) => o.results.length === 0,
  },
  {
    q: "__proto__",
    expectLabel: "Prototype key query does not crash or corrupt facets",
    check: (o) => o.results.length === 0 && typeof o.stateCounts["Maharashtra"] === "number",
  },
  {
    q: "constructor",
    expectLabel: "'constructor' query does not corrupt results",
    check: (o) => o.results.length === 0,
  },
  {
    q: "MH1991",
    expectLabel: "State+year CIN fragment finds Maharashtra 1991 companies",
    check: (o) => o.results.length > 0 && o.results.every((r) => r.company.state === "Maharashtra" && r.company.incorporated.startsWith("1991")),
  },
  {
    q: "U99999XX2025PTC999999",
    expectLabel: "Non-existent valid-shape CIN returns 0",
    check: (o) => o.results.length === 0,
  },
  {
    q: "000000",
    expectLabel: "Non-existent numeric string returns 0",
    check: (o) => o.results.length === 0,
  },
  {
    q: "1",
    expectLabel: "Single digit '1' does not trigger noisy CIN dump",
    check: (o) => o.results.length === 0 && !o.queryMeta.isCinLike,
  },
  {
    q: "12",
    expectLabel: "Two digits '12' does not trigger noisy CIN dump",
    check: (o) => o.results.length === 0 && !o.queryMeta.isCinLike,
  },
];

for (const tc of trickyQueries) {
  const o = engine.search(tc.q, { state: "", status: "" });
  if (!tc.check(o)) {
    fail(
      "tricky",
      `Q=${JSON.stringify(tc.q)} (${tc.expectLabel}) -> count=${o.results.length}, top=${o.results.slice(0, 3).map((r) => `${r.company.name}[${r.reason}:${r.score.toFixed(2)}]`).join(" | ")}, boilerplate=${o.queryMeta.hasOnlyBoilerplate}, isCinLike=${o.queryMeta.isCinLike}`
    );
  }
}

// 6. Facet invariant checks across diverse queries & filter combinations
const testFilters = [
  { state: "", status: "" },
  { state: "Maharashtra", status: "" },
  { state: "", status: "Active" },
  { state: "Telangana", status: "Strike Off" },
  { state: "Delhi", status: "Under Liquidation" },
];
const facetQueries = ["", "Manthan", "Quillon Agro", "Everline Foods Pvt Ltd", "Chemicals", "Vasundhara", "100411"];
for (const q of facetQueries) {
  for (const f of testFilters) {
    const o = engine.search(q, f);
    const stateSum = Object.values(o.stateCounts).reduce((a, b) => a + b, 0);
    const statusSum = Object.values(o.statusCounts).reduce((a, b) => a + b, 0);
    if (f.state && f.status) {
      if ((o.statusCounts[f.status] ?? -1) !== o.results.length) {
        fail("facets", `statusCounts[${f.status}]=${o.statusCounts[f.status]} != results=${o.results.length} for q=${JSON.stringify(q)} f=${JSON.stringify(f)}`);
      }
      if ((o.stateCounts[f.state] ?? -1) !== o.results.length) {
        fail("facets", `stateCounts[${f.state}]=${o.stateCounts[f.state]} != results=${o.results.length} for q=${JSON.stringify(q)} f=${JSON.stringify(f)}`);
      }
    } else if (f.state && statusSum !== o.results.length) {
      fail("facets", `statusSum=${statusSum} != results=${o.results.length} for q=${JSON.stringify(q)} f=${JSON.stringify(f)}`);
    } else if (f.status && stateSum !== o.results.length) {
      fail("facets", `stateSum=${stateSum} != results=${o.results.length} for q=${JSON.stringify(q)} f=${JSON.stringify(f)}`);
    }
    if (o.results.length > o.unfilteredCount) {
      fail("facets", `results > unfilteredCount for q=${JSON.stringify(q)} f=${JSON.stringify(f)}`);
    }
  }
}

// 7. Highlight regex safety check (no crash / no ReDoS)
const hostileHighlightInputs = [
  ".*+?[](){}\\",
  "((((((((((a))))))))))",
  "a".repeat(5000),
  "(India) Private Limited",
  "Everline Foods Pvt. Ltd.",
];
const highlightTimings: number[] = [];
for (const raw of hostileHighlightInputs) {
  const th0 = performance.now();
  const terms = extractHighlightTokens(raw);
  const cleaned = terms.filter((t) => t.length >= 2).sort((a, b) => b.length - a.length);
  if (cleaned.length > 0) {
    const rx = new RegExp(`(${cleaned.map(escapeRegExp).join("|")})`, "gi");
    "Orchidale Electricals (India) Private Limited".split(rx);
  }
  highlightTimings.push(performance.now() - th0);
}

// 8. Check 1000-char/5000-char paste performance & latency distribution
const perfQueries = [
  "",
  "a",
  "Vasundhara",
  "Manthan Logistics Private Limited",
  "Evrline Foods Pvt Ltd",
  "Harbourly Electricals Private Limited",
  "U91543WB1991PTC1O0411",
  "U91543WB1991PTC104011",
  "Quillon Agro ".repeat(40),
  "x".repeat(5000),
  "Chemicals",
  "Private Limited",
];
const latencies: number[] = [];
for (let round = 0; round < 10; round++) {
  for (const q of perfQueries) {
    const t0 = performance.now();
    engine.search(q, { state: "", status: "" });
    latencies.push(performance.now() - t0);
  }
}
latencies.sort((a, b) => a - b);
const p50 = latencies[Math.floor(latencies.length * 0.5)];
const p95 = latencies[Math.floor(latencies.length * 0.95)];
const maxLat = latencies[latencies.length - 1];

// 9. Print summary report
console.log("=== COMPREHENSIVE EDGE QA REPORT ===");
console.log(`Index build time (600 rows): ${buildMs.toFixed(2)} ms`);
console.log(`Search latency (120 calls): p50=${p50.toFixed(2)} ms, p95=${p95.toFixed(2)} ms, max=${maxLat.toFixed(2)} ms`);
console.log(`Highlight max time (hostile inputs): ${Math.max(...highlightTimings).toFixed(2)} ms`);
console.log(`CIN exact: ${cinExactPass}/600 | formatted: ${cinFormattedPass}/600 | suffix6: ${cinSuffix6Pass}/600 | prefix12: ${cinPrefix12Pass}/600`);
console.log(`CIN confusable(sample 100): ${cinConfusablePass}/100 | transposed(sample 100): ${cinTransposedPass}/100 | del1(sample 100): ${cinDeleted1Pass}/100`);
console.log(`Old name exact: ${oldExactPass}/${oldRows.length} | suffix-flipped: ${oldPvtAltPass}/${oldRows.length}`);
console.log(`Cross-collisions (current before old): ${crossCollidePass}/30`);
console.log(`Total failures: ${failures.length}`);
for (const f of failures) {
  console.log(`  [${f.category}] ${f.detail}`);
}
process.exit(failures.length > 0 ? 1 : 0);
