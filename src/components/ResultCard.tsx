"use client";

import { useState } from "react";
import { Check, ChevronRight, Copy, History } from "lucide-react";
import type { SearchResult } from "@/types/company";
import { formatCapitalShort, formatDate } from "@/lib/format";
import { HighlightText } from "./HighlightText";
import { StatusBadge } from "./StatusBadge";

interface ResultCardProps {
  result: SearchResult;
  onSelect: (result: SearchResult, triggerEl: HTMLButtonElement | null) => void;
}

export function ResultCard({ result, onSelect }: ResultCardProps) {
  const { company, matchedField, reason, score, highlightTerms } = result;
  const [copied, setCopied] = useState(false);

  const isOldNameMatch = matchedField === "old_name";
  const isCinMatch = matchedField === "cin";
  const isFuzzyMatch =
    reason === "fuzzy_name" || reason === "fuzzy_old_name";

  const cinMatchLabel =
    reason === "exact_cin"
      ? "Exact CIN match"
      : score >= 0.15
        ? "Close CIN match"
        : "Partial CIN match";

  async function handleCopyCin() {
    try {
      await navigator.clipboard.writeText(company.companyNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API may be unavailable on non-HTTPS origins; fail silently.
    }
  }

  return (
    <article className="group relative rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-blue-300 hover:shadow-sm focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-600/10 sm:p-5">
      {/* Top row: registered name (primary stretched button) + status badge */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-[16px] font-semibold leading-snug text-slate-900 group-hover:text-blue-900 sm:text-[17px]">
            {/* Stretched button covers the whole card without nesting interactive elements */}
            <button
              type="button"
              onClick={(e) => onSelect(result, e.currentTarget)}
              className="text-left focus:outline-none after:absolute after:inset-0 after:rounded-xl after:content-['']"
            >
              <HighlightText
                text={company.name}
                terms={matchedField === "name" ? highlightTerms : []}
              />
            </button>
          </h2>

          {/* Match attribution / former name line */}
          {isOldNameMatch && company.oldName ? (
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
              <span className="inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 font-medium text-amber-900">
                <History className="h-3 w-3 shrink-0" />
                Matched former name
              </span>
              <span className="break-words text-slate-700">
                <HighlightText
                  text={company.oldName}
                  terms={highlightTerms}
                />
              </span>
            </div>
          ) : company.oldName ? (
            <p className="mt-1 flex items-center gap-1.5 break-words text-xs text-slate-600">
              <History className="h-3 w-3 shrink-0 text-slate-500" />
              <span>Formerly: {company.oldName}</span>
            </p>
          ) : null}

          {(isCinMatch || isFuzzyMatch) && (
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {isCinMatch && (
                <span className="inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-800">
                  {cinMatchLabel}
                </span>
              )}
              {isFuzzyMatch && (
                <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                  Close spelling match
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2 self-start">
          <StatusBadge status={company.status} />
          <ChevronRight
            aria-hidden="true"
            className="hidden h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-blue-600 sm:block"
          />
        </div>
      </div>

      {/* Bottom structured disambiguation grid */}
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-slate-100 pt-3 sm:grid-cols-[minmax(0,1.65fr)_minmax(0,0.9fr)_minmax(0,0.85fr)_minmax(0,0.7fr)]">
        <div className="col-span-2 min-w-0 sm:col-span-1">
          <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
            CIN
          </dt>
          <dd className="mt-0.5 flex items-center gap-1.5">
            <span className="font-mono-tabular break-all text-[13px] font-medium text-slate-800">
              <HighlightText
                text={company.companyNumber}
                terms={isCinMatch ? highlightTerms : []}
              />
            </span>
            <button
              type="button"
              onClick={handleCopyCin}
              aria-label={
                copied
                  ? `Copied CIN ${company.companyNumber}`
                  : `Copy CIN ${company.companyNumber}`
              }
              title={copied ? "Copied!" : "Copy CIN"}
              className="relative z-10 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:h-7 sm:w-7"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-700" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
            <span role="status" className="sr-only">
              {copied ? `Copied CIN ${company.companyNumber}` : ""}
            </span>
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
            State
          </dt>
          <dd className="mt-0.5 truncate text-[13px] font-medium text-slate-700">
            {company.state}
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
            Incorporated
          </dt>
          <dd className="tabular-nums mt-0.5 text-[13px] font-medium text-slate-700">
            {formatDate(company.incorporated)}
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
            Paid-up Capital
          </dt>
          <dd className="tabular-nums mt-0.5 text-[13px] font-medium text-slate-700">
            {formatCapitalShort(company.paidUpCapitalInr)}
          </dd>
        </div>
      </dl>
    </article>
  );
}
