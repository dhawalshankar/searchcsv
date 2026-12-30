import fs from "node:fs";
import path from "node:path";
import Papa from "papaparse";
import type { Company, CompanyStatus, SearchFilters } from "../src/types/company.ts";
import { createSearchEngine } from "../src/lib/search/engine.ts";

interface EvalCase {
  name: string;
  query: string;
  filters?: Partial<SearchFilters>;
  check: (outcome: ReturnType<ReturnType<typeof createSearchEngine>["search"]>) => string | null;
}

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

if (companies.length !== 600) {
  console.error(`Expected 600 companies, got ${companies.length}`);
  process.exit(1);
}

const engine = createSearchEngine(companies);

const CASES: EvalCase[] = [
  {
    name: "Exact CIN",
    query: "U91543WB1991PTC100411",
    check: (o) =>
      o.results[0]?.company.companyNumber === "U91543WB1991PTC100411" &&
      o.results[0]?.reason === "exact_cin"
        ? null
        : `Expected U91543WB1991PTC100411 (exact_cin) #1, got ${o.results[0]?.company.companyNumber} (${o.results[0]?.reason})`,
  },
  {
    name: "Lowercase / spaced CIN",
    query: "u91543 wb1991 ptc100411",
    check: (o) =>
      o.results[0]?.company.companyNumber === "U91543WB1991PTC100411"
        ? null
        : `Expected U91543WB1991PTC100411 #1, got ${o.results[0]?.company.companyNumber}`,
  },
  {
    name: "Partial CIN suffix (100411)",
    query: "100411",
    check: (o) =>
      o.results[0]?.company.companyNumber === "U91543WB1991PTC100411"
        ? null
        : `Expected U91543WB1991PTC100411 #1, got ${o.results[0]?.company.companyNumber}`,
  },
  {
    name: "Typoed CIN (O instead of 0)",
    query: "U91543WB1991PTC1O0411",
    check: (o) =>
      o.results[0]?.company.companyNumber === "U91543WB1991PTC100411"
        ? null
        : `Expected U91543WB1991PTC100411 #1, got ${o.results[0]?.company.companyNumber}`,
  },
  {
    name: "Transposed CIN digits (104011)",
    query: "U91543WB1991PTC104011",
    check: (o) =>
      o.results.some((r) => r.company.companyNumber === "U91543WB1991PTC100411")
        ? null
        : `Expected U91543WB1991PTC100411 in results, got ${o.results.slice(0, 3).map((r) => r.company.companyNumber)}`,
  },
  {
    name: "Brand typo: Vasundhara -> Vasundhra",
    query: "Vasundhara",
    check: (o) =>
      o.results.length >= 25 && o.results[0]?.company.name.startsWith("Vasundhra")
        ? null
        : `Expected >=25 Vasundhra results, got ${o.results.length}, top=${o.results[0]?.company.name}`,
  },
  {
    name: "Brand typo: Kaverya -> Kaveriya",
    query: "Kaverya",
    check: (o) =>
      o.results.length >= 20 && o.results[0]?.company.name.startsWith("Kaveriya")
        ? null
        : `Expected >=20 Kaveriya results, got ${o.results.length}, top=${o.results[0]?.company.name}`,
  },
  {
    name: "Brand typo: Yashodp -> Yashodeep",
    query: "Yashodp",
    check: (o) =>
      o.results.length >= 20 && o.results[0]?.company.name.startsWith("Yashodeep")
        ? null
        : `Expected >=20 Yashodeep results, got ${o.results.length}, top=${o.results[0]?.company.name}`,
  },
  {
    name: "Old name (stored Pvt Ltd, queried Private Limited)",
    query: "Everline Foods Private Limited",
    check: (o) => {
      const hit = o.results.find(
        (r) => r.company.companyNumber === "U91543WB1991PTC100411"
      );
      return hit && hit.matchedField === "old_name" && hit.reason === "exact_old_name"
        ? null
        : `Expected U91543WB1991PTC100411 as exact_old_name, got ${JSON.stringify(o.results.slice(0, 3).map((r) => [r.company.companyNumber, r.reason]))}`;
    },
  },
  {
    name: "Old name typo: Evrline Foods Pvt Ltd",
    query: "Evrline Foods Pvt Ltd",
    check: (o) =>
      o.results[0]?.company.companyNumber === "U91543WB1991PTC100411" &&
      o.results[0]?.matchedField === "old_name"
        ? null
        : `Expected U91543WB1991PTC100411 #1 via old_name, got ${o.results[0]?.company.companyNumber} (${o.results[0]?.matchedField})`,
  },
  {
    name: "Current vs old-name collision ordering",
    query: "Harbourly Electricals Private Limited",
    check: (o) => {
      const firstCin = o.results[0]?.company.companyNumber;
      const oldIdx = o.results.findIndex(
        (r) => r.company.companyNumber === "U16488TG1997PTC100685"
      );
      if (firstCin !== "U78609RJ2019PTC145210") {
        return `Expected current U78609RJ2019PTC145210 #1, got ${firstCin}`;
      }
      if (oldIdx < 1 || o.results[oldIdx].matchedField !== "old_name") {
        return `Expected U16488TG1997PTC100685 after #1 via old_name, got idx=${oldIdx}`;
      }
      if (o.results.length < 7) {
        return `Expected at least 7 Harbourly Electricals matches (current + variants + old names), got ${o.results.length}`;
      }
      return null;
    },
  },
  {
    name: "Duplicate old_name (Aarohan Foods Pvt Ltd)",
    query: "Aarohan Foods Pvt Ltd",
    check: (o) => {
      const hits = new Set(
        o.results
          .filter((r) => r.matchedField === "old_name")
          .map((r) => r.company.companyNumber)
      );
      return hits.has("U86370TN2015PTC152471") && hits.has("U96869UP1985PTC178638")
        ? null
        : `Expected both TN & UP companies via old_name, got ${Array.from(hits)}`;
    },
  },
  {
    name: "(India) vs plain India twin",
    query: "Indrayani Packaging India",
    check: (o) => {
      const topTwo = new Set(
        o.results.slice(0, 2).map((r) => r.company.companyNumber)
      );
      return topTwo.has("U89691DL2001PTC106302") &&
        topTwo.has("U80723TN2002PTC165623")
        ? null
        : `Expected both DL (India) and TN India twins in top 2, got ${o.results.slice(0, 3).map((r) => r.company.companyNumber)}`;
    },
  },
  {
    name: "Legal suffix precision (Limited beats Private Limited)",
    query: "Bluepeak Infra India Limited",
    check: (o) =>
      o.results[0]?.company.companyNumber === "U26441RJ1988PLC100137" &&
      o.results[1]?.company.companyNumber === "U20298TN2003PTC150690"
        ? null
        : `Expected PLC RJ #1 then PTC TN #2, got ${o.results.slice(0, 3).map((r) => `${r.company.companyNumber}(${r.company.name})`)}`,
  },
  {
    name: "Same (name, state, status) twins",
    query: "Manthan Logistics Private Limited",
    filters: { state: "Telangana", status: "Active" },
    check: (o) => {
      const exact = o.results.filter(
        (r) =>
          r.company.name === "Manthan Logistics Private Limited" &&
          r.company.state === "Telangana" &&
          r.company.status === "Active"
      );
      return exact.length === 2
        ? null
        : `Expected 2 exact Telangana Active twins, got ${exact.length}`;
    },
  },
  {
    name: "Same (name, state, year) twins",
    query: "Everline Agro Private Limited",
    filters: { state: "Gujarat" },
    check: (o) => {
      const cins = new Set(o.results.map((r) => r.company.companyNumber));
      return cins.has("U55060GJ1987PTC151649") && cins.has("U97818GJ1987PTC174665")
        ? null
        : `Expected both 1987 GJ twins, got ${Array.from(cins)}`;
    },
  },
  {
    name: "Very short query 'a' (no fuzzy dump)",
    query: "a",
    check: (o) => {
      const allFuzzy = o.results.some((r) => r.reason.startsWith("fuzzy"));
      return !allFuzzy && o.results.length > 0 && o.results.length <= 30
        ? null
        : `Expected prefix-only <=30 results, got ${o.results.length} (hasFuzzy=${allFuzzy})`;
    },
  },
  {
    name: "Very short query 'sh' (no fuzzy dump)",
    query: "sh",
    check: (o) =>
      o.results.length === 0
        ? null
        : `Expected 0 prefix matches for 'sh', got ${o.results.length}`,
  },
  {
    name: "Boilerplate-only query 'Private Limited'",
    query: "Private Limited",
    check: (o) =>
      o.queryMeta.hasOnlyBoilerplate && o.results.length >= 506
        ? null
        : `Expected boilerplate-only match with >=506 hits, got ${o.results.length} (boilerplate=${o.queryMeta.hasOnlyBoilerplate})`,
  },
  {
    name: "Filter conflict: Quillon Agro + Maharashtra",
    query: "Quillon Agro",
    filters: { state: "Maharashtra" },
    check: (o) =>
      o.results.length === 0 && o.unfilteredCount === 5
        ? null
        : `Expected 0 filtered and 5 unfiltered (4 current + 1 old_name), got ${o.results.length} / ${o.unfilteredCount}`,
  },
  {
    name: "Regex special chars",
    query: ".*+?[](){}\\",
    check: (o) =>
      o.results.length === 0 && o.unfilteredCount === 0
        ? null
        : `Expected 0 results safely, got ${o.results.length}`,
  },
  {
    name: "Very long input (500 chars)",
    query: "Quillon Agro ".repeat(40),
    check: (o) =>
      o.queryMeta.wasTruncated && o.queryMeta.effective.length <= 120
        ? null
        : `Expected wasTruncated=true and len<=120, got truncated=${o.queryMeta.wasTruncated} len=${o.queryMeta.effective.length}`,
  },
  {
    name: "Garbage query yields suggestions=0 or safe empty",
    query: "zzzzxqwkjhgf",
    check: (o) =>
      o.results.length === 0
        ? null
        : `Expected 0 results for garbage input, got ${o.results.length}`,
  },
  {
    name: "Empty query browses all 600 companies",
    query: "",
    check: (o) =>
      o.queryMeta.isEmpty && o.results.length === 600
        ? null
        : `Expected empty browse of 600 rows, got ${o.results.length}`,
  },
  {
    name: "Severe typo triggers 'Did you mean' suggestion",
    query: "Vasundhxxx",
    check: (o) =>
      o.results.length === 0 || o.results[0]?.company.name.startsWith("Vasundhra")
        ? o.results.length === 0 && o.queryMeta.suggestions.length === 0
          ? "Expected either Vasundhra match or non-empty suggestions"
          : null
        : `Unexpected top hit: ${o.results[0]?.company.name}`,
  },
];

let failed = 0;
console.log(`\nRunning ${CASES.length} golden search evaluation cases against 600 companies...\n`);

for (const tc of CASES) {
  const filters: SearchFilters = {
    state: tc.filters?.state ?? "",
    status: tc.filters?.status ?? "",
  };
  const outcome = engine.search(tc.query, filters);
  const err = tc.check(outcome);
  if (err) {
    failed += 1;
    console.log(`[FAIL] ${tc.name}\n       ${err}`);
  } else {
    console.log(
      `[PASS] ${tc.name} (results=${outcome.results.length}, unfiltered=${outcome.unfilteredCount})`
    );
  }
}

console.log(`\nSummary: ${CASES.length - failed}/${CASES.length} passed, ${failed} failed.`);
process.exit(failed > 0 ? 1 : 0);
