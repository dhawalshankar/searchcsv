import fs from "node:fs";
import path from "node:path";
import Papa from "papaparse";
import type { Company, CompanyStatus } from "@/types/company";

const REQUIRED_COLUMNS = [
  "company_number",
  "name",
  "old_name",
  "state",
  "incorporated",
  "status",
  "paid_up_capital_inr",
] as const;

const VALID_STATUSES = new Set<CompanyStatus>([
  "Active",
  "Amalgamated",
  "Strike Off",
  "Under Liquidation",
]);

const STATUS_DISPLAY_ORDER: CompanyStatus[] = [
  "Active",
  "Amalgamated",
  "Under Liquidation",
  "Strike Off",
];

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const CIN_RE = /^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/;

type RawCompanyRow = Record<(typeof REQUIRED_COLUMNS)[number], string>;

export interface LoadedDataset {
  companies: Company[];
  states: string[];
  statuses: CompanyStatus[];
}

export function loadCompanies(): LoadedDataset {
  const csvPath = path.join(process.cwd(), "companies.csv");
  const csvContent = fs.readFileSync(csvPath, "utf-8");

  const parsed = Papa.parse<RawCompanyRow>(csvContent, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (header) => header.trim(),
    transform: (value) => value.trim(),
  });

  if (parsed.errors.length > 0) {
    const first = parsed.errors[0];
    throw new Error(
      `Failed to parse companies.csv (row ${first.row ?? "unknown"}): ${first.message}`
    );
  }

  const fields = parsed.meta.fields ?? [];
  const missingColumns = REQUIRED_COLUMNS.filter(
    (col) => !fields.includes(col)
  );
  if (missingColumns.length > 0) {
    throw new Error(
      `companies.csv is missing required columns: ${missingColumns.join(", ")}`
    );
  }

  const companies: Company[] = parsed.data.map((row, idx) => {
    const lineNo = idx + 2;

    if (!CIN_RE.test(row.company_number)) {
      throw new Error(
        `Invalid CIN at row ${lineNo}: "${row.company_number}"`
      );
    }

    if (!row.name) {
      throw new Error(`Missing company name at row ${lineNo}`);
    }

    if (!row.state) {
      throw new Error(`Missing state at row ${lineNo}`);
    }

    if (!ISO_DATE_RE.test(row.incorporated)) {
      throw new Error(
        `Invalid incorporated date at row ${lineNo}: "${row.incorporated}"`
      );
    }

    if (!VALID_STATUSES.has(row.status as CompanyStatus)) {
      throw new Error(`Unexpected status at row ${lineNo}: "${row.status}"`);
    }

    const paidUpCapitalInr = Number(row.paid_up_capital_inr);
    if (!Number.isInteger(paidUpCapitalInr) || paidUpCapitalInr <= 0) {
      throw new Error(
        `Invalid paid_up_capital_inr at row ${lineNo}: "${row.paid_up_capital_inr}"`
      );
    }

    return {
      companyNumber: row.company_number,
      name: row.name,
      oldName: row.old_name ? row.old_name : null,
      state: row.state,
      incorporated: row.incorporated,
      status: row.status as CompanyStatus,
      paidUpCapitalInr,
    };
  });

  const states = Array.from(new Set(companies.map((c) => c.state))).sort(
    (a, b) => a.localeCompare(b)
  );

  const presentStatuses = new Set(companies.map((c) => c.status));
  const statuses = STATUS_DISPLAY_ORDER.filter((s) => presentStatuses.has(s));

  return { companies, states, statuses };
}
