"use client";

import { FilterX, SearchX } from "lucide-react";
import type { QueryMeta, SearchFilters } from "@/types/company";

interface EmptyStateProps {
  queryMeta: QueryMeta;
  filters: SearchFilters;
  unfilteredCount: number;
  unfilteredOldNameCount: number;
  onClearFilters: () => void;
  onResetAll: () => void;
  onSelectSuggestion: (suggestion: string) => void;
}

function truncateDisplay(text: string, max = 64): string {
  const clean = text.trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max)}…`;
}

export function EmptyState({
  queryMeta,
  filters,
  unfilteredCount,
  unfilteredOldNameCount,
  onClearFilters,
  onResetAll,
  onSelectSuggestion,
}: EmptyStateProps) {
  const activeFilterParts = [filters.state, filters.status].filter(Boolean);
  const displayQuery = truncateDisplay(queryMeta.raw);

  // Case A: Filters hid valid matches for this query
  if (unfilteredCount > 0 && activeFilterParts.length > 0) {
    return (
      <div className="rounded-xl border border-amber-200 bg-white px-6 py-10 text-center shadow-xs sm:px-10">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-700">
          <FilterX className="h-6 w-6" />
        </span>
        <h2 className="mt-4 text-base font-semibold text-slate-900 sm:text-lg">
          No matches in {activeFilterParts.join(" · ")}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
          {queryMeta.isEmpty ? (
            <>
              <strong className="font-semibold text-slate-900">
                {unfilteredCount}
              </strong>{" "}
              {unfilteredCount === 1 ? "company exists" : "companies exist"} in
              the full directory outside your active filters.
            </>
          ) : (
            <>
              <strong className="font-semibold text-slate-900">
                {unfilteredCount}
              </strong>{" "}
              {unfilteredCount === 1 ? "company matches" : "companies match"}{" "}
              <span className="break-all font-medium text-slate-800">
                &ldquo;{displayQuery}&rdquo;
              </span>{" "}
              if you remove your active filters
              {unfilteredOldNameCount > 0
                ? ` (${unfilteredOldNameCount} via former name)`
                : ""}
              .
            </>
          )}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#0f2544] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#183763] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            Clear filters to show {unfilteredCount}
          </button>
          {!queryMeta.isEmpty && (
            <button
              type="button"
              onClick={onResetAll}
              className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              Reset search &amp; filters
            </button>
          )}
        </div>
      </div>
    );
  }

  // Case B: Genuine zero matches
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-6 py-10 text-center shadow-xs sm:px-10">
      <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <SearchX className="h-6 w-6" />
      </span>
      <h2 className="mt-4 text-base font-semibold text-slate-900 sm:text-lg">
        No companies found for{" "}
        <span className="break-all text-slate-700">
          &ldquo;{displayQuery}&rdquo;
        </span>
      </h2>

      {queryMeta.suggestions.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Did you mean
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            {queryMeta.suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => onSelectSuggestion(suggestion)}
                className="inline-flex min-h-[38px] items-center rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-sm font-medium text-blue-900 transition hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mx-auto mt-6 max-w-md rounded-lg bg-slate-50 p-4 text-left text-xs text-slate-600">
        <p className="font-semibold text-slate-800">What to try next</p>
        <ul className="mt-2 list-disc space-y-1.5 pl-4 leading-relaxed">
          <li>
            Search a shorter keyword (e.g.,{" "}
            <strong className="font-medium text-slate-800">Manthan</strong> or{" "}
            <strong className="font-medium text-slate-800">Chemicals</strong>)
          </li>
          <li>
            Check the spelling of a brand name, or try the company&rsquo;s
            former registered name
          </li>
          <li>
            Enter the full 21-character CIN or just its last 6 digits (e.g.,{" "}
            <strong className="font-mono font-medium text-slate-800">
              100411
            </strong>
            )
          </li>
        </ul>
      </div>

      <button
        type="button"
        onClick={onResetAll}
        className="mt-6 inline-flex min-h-[42px] items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
      >
        Browse all 600 companies
      </button>
    </div>
  );
}
