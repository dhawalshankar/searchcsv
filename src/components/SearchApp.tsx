"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Building2, ShieldCheck } from "lucide-react";
import type {
  Company,
  CompanyStatus,
  SearchFilters,
  SearchResult,
} from "@/types/company";
import { createSearchEngine } from "@/lib/search/engine";
import { SearchBar } from "./SearchBar";
import { FilterBar } from "./FilterBar";
import { ResultCard } from "./ResultCard";
import { CompanyDrawer } from "./CompanyDrawer";
import { EmptyState } from "./EmptyState";

const PAGE_SIZE = 30;

interface SearchAppProps {
  companies: Company[];
  states: string[];
  statuses: CompanyStatus[];
}

export function SearchApp({ companies, states, statuses }: SearchAppProps) {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<SearchFilters>({
    state: "",
    status: "",
  });
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selected, setSelected] = useState<SearchResult | null>(null);
  const [urlReady, setUrlReady] = useState(false);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const handleSelectResult = useCallback(
    (item: SearchResult, triggerEl: HTMLButtonElement | null) => {
      lastTriggerRef.current = triggerEl;
      setSelected(item);
    },
    []
  );

  const handleCloseDrawer = useCallback(() => {
    setSelected(null);
    const trigger = lastTriggerRef.current;
    lastTriggerRef.current = null;
    if (trigger) {
      window.requestAnimationFrame(() => trigger.focus());
    }
  }, []);

  // Hydrate initial search & filters from URL query params (no Suspense needed).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q") ?? "";
    const st = params.get("state") ?? "";
    const status = params.get("status") ?? "";

    if (q.trim()) setQuery(q);
    if (st && states.includes(st)) {
      setFilters((prev) => ({ ...prev, state: st }));
    }
    if (status && statuses.includes(status as CompanyStatus)) {
      setFilters((prev) => ({ ...prev, status }));
    }
    setUrlReady(true);
  }, [states, statuses]);

  // Keep shareable URL in sync with shallow replaceState.
  useEffect(() => {
    if (!urlReady) return;
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (filters.state) params.set("state", filters.state);
    if (filters.status) params.set("status", filters.status);

    const qs = params.toString();
    const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }, [query, filters, urlReady]);

  const engine = useMemo(() => createSearchEngine(companies), [companies]);

  const outcome = useMemo(
    () => engine.search(query, filters),
    [engine, query, filters]
  );

  // Reset pagination whenever query or filters change.
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [query, filters.state, filters.status]);

  const displayedResults = outcome.results.slice(0, visibleCount);
  const remainingCount = outcome.results.length - displayedResults.length;

  function handleResetFilters() {
    setFilters({ state: "", status: "" });
  }

  function handleResetAll() {
    setQuery("");
    setFilters({ state: "", status: "" });
  }

  const matchedViaOldName = outcome.results.filter(
    (r) => r.matchedField === "old_name"
  ).length;

  return (
    <div className="min-h-screen bg-[#f6f8fb]">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={handleResetAll}
            className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded-lg"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#0f2544] text-white shadow-xs">
              <Building2 className="h-4 w-4" />
            </span>
            <span className="leading-tight">
              <span className="block text-[15px] font-bold tracking-tight text-[#0f2544]">
                FileSure
              </span>
              <span className="block text-[11px] font-medium text-slate-500">
                Company Search
              </span>
            </span>
          </button>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-medium text-slate-600">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span className="tabular-nums">{companies.length} records</span>
          </div>
        </div>
      </header>

      {/* Search hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-7 sm:px-6 sm:py-9">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Search Indian companies
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
              Look up registered names, former names, or 21-character CINs —
              typo-tolerant and built to tell similar entities apart.
            </p>
          </div>

          <div className="mt-5">
            <SearchBar
              value={query}
              onChange={setQuery}
              wasTruncated={outcome.queryMeta.wasTruncated}
              onQuickSearch={(sample) => setQuery(sample)}
              showQuickExamples={outcome.queryMeta.isEmpty}
            />
          </div>
        </div>
      </section>

      {/* Main workspace */}
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-7">
        <FilterBar
          states={states}
          statuses={statuses}
          filters={filters}
          stateCounts={outcome.stateCounts}
          statusCounts={outcome.statusCounts}
          totalResults={outcome.results.length}
          unfilteredCount={outcome.unfilteredCount}
          onStateChange={(state) =>
            setFilters((prev) => ({ ...prev, state }))
          }
          onStatusChange={(status) =>
            setFilters((prev) => ({ ...prev, status }))
          }
          onResetAll={handleResetFilters}
        />

        {/* Result count summary */}
        <div
          aria-live="polite"
          className="mt-5 flex flex-wrap items-baseline justify-between gap-2"
        >
          <p className="text-sm text-slate-700">
            {outcome.results.length > 0 ? (
              <>
                Showing{" "}
                <strong className="tabular-nums font-semibold text-slate-900">
                  {displayedResults.length}
                </strong>{" "}
                of{" "}
                <strong className="tabular-nums font-semibold text-slate-900">
                  {outcome.results.length}
                </strong>{" "}
                {outcome.results.length === 1 ? "company" : "companies"}
                {!outcome.queryMeta.isEmpty && (
                  <>
                    {" "}
                    for{" "}
                    <span className="break-all font-medium text-slate-800">
                      &ldquo;
                      {outcome.queryMeta.effective.length > 40
                        ? `${outcome.queryMeta.effective.slice(0, 40)}…`
                        : outcome.queryMeta.effective}
                      &rdquo;
                    </span>
                  </>
                )}
                {matchedViaOldName > 0 && (
                  <span className="text-slate-600">
                    {" "}
                    · {matchedViaOldName} via former name
                  </span>
                )}
              </>
            ) : (
              <span>0 companies shown</span>
            )}
          </p>

          {outcome.results.length > 0 && (
            <p className="text-xs text-slate-600">
              Click any record for full details &amp; CIN breakdown
            </p>
          )}
        </div>

        {/* Results or empty state */}
        <section aria-label="Search results" className="mt-3.5">
          {outcome.results.length === 0 ? (
            <EmptyState
              queryMeta={outcome.queryMeta}
              filters={filters}
              unfilteredCount={outcome.unfilteredCount}
              unfilteredOldNameCount={outcome.unfilteredOldNameCount}
              onClearFilters={handleResetFilters}
              onResetAll={handleResetAll}
              onSelectSuggestion={(suggestion) => setQuery(suggestion)}
            />
          ) : (
            <div className="space-y-3">
              {displayedResults.map((result) => (
                <ResultCard
                  key={result.company.companyNumber}
                  result={result}
                  onSelect={handleSelectResult}
                />
              ))}

              {remainingCount > 0 && (
                <div className="pt-3 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-white px-6 py-2.5 text-sm font-medium text-slate-800 shadow-xs transition hover:border-blue-300 hover:bg-blue-50/40 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    Show {Math.min(PAGE_SIZE, remainingCount)} more (
                    {remainingCount} remaining)
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <footer className="mt-8 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-col gap-1 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>
            FileSure Company Search · Sample dataset of {companies.length}{" "}
            synthetic Indian companies
          </span>
          <span>Includes Active, Amalgamated, Liquidation &amp; Strike Off records</span>
        </div>
      </footer>

      <CompanyDrawer
        selected={selected}
        onClose={handleCloseDrawer}
      />
    </div>
  );
}
