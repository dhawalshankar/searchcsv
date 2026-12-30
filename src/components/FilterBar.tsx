"use client";

import { RotateCcw, X } from "lucide-react";
import type { CompanyStatus, SearchFilters } from "@/types/company";
import { statusDotClass } from "./StatusBadge";

interface FilterBarProps {
  states: string[];
  statuses: CompanyStatus[];
  filters: SearchFilters;
  stateCounts: Record<string, number>;
  statusCounts: Record<string, number>;
  totalResults: number;
  unfilteredCount: number;
  onStateChange: (state: string) => void;
  onStatusChange: (status: string) => void;
  onResetAll: () => void;
}

export function FilterBar({
  states,
  statuses,
  filters,
  stateCounts,
  statusCounts,
  totalResults,
  unfilteredCount,
  onStateChange,
  onStatusChange,
  onResetAll,
}: FilterBarProps) {
  const hasFilters = Boolean(filters.state || filters.status);

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Status pills (scrollable cleanly on small phones) */}
        <div
          role="group"
          aria-label="Filter by company status"
          className="-mx-4 flex items-center gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
        >
          <button
            type="button"
            onClick={() => onStatusChange("")}
            aria-pressed={!filters.status}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:min-h-[36px] ${
              !filters.status
                ? "border-[#0f2544] bg-[#0f2544] text-white"
                : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
            }`}
          >
            All statuses
            <span
              className={`tabular-nums rounded px-1.5 py-0.5 text-[11px] leading-none ${
                !filters.status
                  ? "bg-white/15 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {Object.values(statusCounts).reduce((a, b) => a + b, 0)}
            </span>
          </button>

          {statuses.map((status) => {
            const isSelected = filters.status === status;
            const count = statusCounts[status] ?? 0;
            return (
              <button
                key={status}
                type="button"
                onClick={() => onStatusChange(isSelected ? "" : status)}
                aria-pressed={isSelected}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:min-h-[36px] ${
                  isSelected
                    ? "border-blue-700 bg-blue-50 text-blue-900"
                    : count === 0
                      ? "border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300 hover:text-slate-700"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${statusDotClass(status)}`}
                />
                {status}
                <span
                  className={`tabular-nums rounded px-1.5 py-0.5 text-[11px] leading-none ${
                    isSelected
                      ? "bg-blue-200/70 text-blue-900"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* State dropdown */}
        <div className="flex shrink-0 items-center gap-2">
          <label
            htmlFor="state-filter-select"
            className="text-xs font-medium text-slate-600 sm:sr-only"
          >
            State
          </label>
          <select
            id="state-filter-select"
            aria-label="Filter by state"
            value={filters.state}
            onChange={(e) => onStateChange(e.target.value)}
            className="min-h-[42px] w-full min-w-[190px] rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-base text-slate-800 shadow-xs outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 sm:min-h-[38px] sm:w-auto sm:text-xs"
          >
            <option value="">
              All states ({Object.values(stateCounts).reduce((a, b) => a + b, 0)})
            </option>
            {states.map((state) => (
              <option key={state} value={state}>
                {state} ({stateCounts[state] ?? 0})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Active filter pills */}
      {hasFilters && (
        <div className="flex flex-wrap items-center gap-2">
          {filters.state && (
            <button
              type="button"
              onClick={() => onStateChange("")}
              className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-900 transition hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              aria-label={`Remove state filter ${filters.state}`}
            >
              State: {filters.state}
              <X className="h-3 w-3" />
            </button>
          )}
          {filters.status && (
            <button
              type="button"
              onClick={() => onStatusChange("")}
              className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-900 transition hover:bg-blue-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              aria-label={`Remove status filter ${filters.status}`}
            >
              Status: {filters.status}
              <X className="h-3 w-3" />
            </button>
          )}
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-slate-600 transition hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <RotateCcw className="h-3 w-3" />
            Reset filters
          </button>
          {totalResults < unfilteredCount && (
            <span className="text-xs text-slate-600 tabular-nums">
              ({unfilteredCount - totalResults} hidden by filters)
            </span>
          )}
        </div>
      )}
    </div>
  );
}
