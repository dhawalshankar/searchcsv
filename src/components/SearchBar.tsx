"use client";

import { useEffect, useRef } from "react";
import { AlertCircle, Search, X } from "lucide-react";
import { MAX_QUERY_LENGTH } from "@/lib/search/normalize";

interface SearchBarProps {
  value: string;
  onChange: (next: string) => void;
  wasTruncated: boolean;
  onQuickSearch: (sample: string) => void;
  showQuickExamples: boolean;
}

const QUICK_EXAMPLES = [
  { label: "Vasundhara", hint: "typo" },
  { label: "Everline Foods Pvt Ltd", hint: "old name" },
  { label: "U91543WB1991PTC100411", hint: "CIN" },
  { label: "Manthan Logistics", hint: "near-twins" },
] as const;

export function SearchBar({
  value,
  onChange,
  wasTruncated,
  onQuickSearch,
  showQuickExamples,
}: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable
      ) {
        return;
      }
      e.preventDefault();
      inputRef.current?.focus();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="w-full">
      <label htmlFor="company-search-input" className="sr-only">
        Search companies by name, former name, or CIN
      </label>
      <div className="relative flex items-center">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-4 h-5 w-5 text-slate-500"
        />
        <input
          ref={inputRef}
          id="company-search-input"
          type="text"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search company name, former name, or CIN…"
          className="min-h-[52px] w-full rounded-xl border border-slate-300 bg-white pl-12 pr-20 text-base text-slate-900 shadow-sm outline-none transition placeholder:text-slate-500 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 sm:min-h-[56px] sm:pr-24 sm:text-[17px]"
        />
        <div className="absolute right-3 flex items-center gap-1.5">
          {value ? (
            <button
              type="button"
              onClick={() => {
                onChange("");
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <kbd
              aria-hidden="true"
              className="hidden select-none rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs text-slate-500 sm:inline-block"
            >
              /
            </kbd>
          )}
        </div>
      </div>

      {wasTruncated && (
        <p
          role="status"
          className="mt-2 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Long search text detected — matching on the first{" "}
            <strong className="font-semibold">{MAX_QUERY_LENGTH}</strong>{" "}
            characters. Try a shorter company name or 21-character CIN.
          </span>
        </p>
      )}

      {showQuickExamples && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-600">Try:</span>
          {QUICK_EXAMPLES.map((example) => (
            <button
              key={example.label}
              type="button"
              onClick={() => onQuickSearch(example.label)}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/50 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <span className="font-medium">{example.label}</span>
              <span className="text-[11px] text-slate-500">
                {example.hint}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
