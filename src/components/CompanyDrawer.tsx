"use client";

import { useEffect, useRef, useState } from "react";
import { Building2, Check, Copy, History, X } from "lucide-react";
import type { SearchResult } from "@/types/company";
import {
  formatCapitalFull,
  formatCapitalShort,
  formatDate,
  parseCinBreakdown,
} from "@/lib/format";
import { StatusBadge } from "./StatusBadge";

interface CompanyDrawerProps {
  selected: SearchResult | null;
  onClose: () => void;
}

export function CompanyDrawer({ selected, onClose }: CompanyDrawerProps) {
  const [copied, setCopied] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!selected) return;
    setCopied(false);

    // Move keyboard focus into the dialog on open.
    closeButtonRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;

      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selected, onClose]);

  if (!selected) return null;

  const { company, matchedField } = selected;
  const cinParts = parseCinBreakdown(company.companyNumber);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(company.companyNumber);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore if clipboard API is unavailable.
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="company-drawer-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close company details"
        onClick={onClose}
        className="fixed inset-0 cursor-default bg-slate-900/35 backdrop-blur-[1px] transition-opacity"
      />

      {/* Drawer panel */}
      <aside
        ref={panelRef}
        className="relative z-10 flex h-full w-full max-w-lg flex-col overflow-y-auto border-l border-slate-200 bg-white shadow-2xl"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-200 bg-white/95 px-5 py-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0f2544] text-white">
              <Building2 className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Company Record
            </span>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 sm:h-9 sm:w-9"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 p-5 sm:p-6">
          {/* Header summary */}
          <div>
            <StatusBadge status={company.status} />
            <h2
              id="company-drawer-title"
              className="mt-3 break-words text-xl font-semibold leading-snug text-slate-900"
            >
              {company.name}
            </h2>
            {company.oldName && (
              <div
                className={`mt-3 flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs ${
                  matchedField === "old_name"
                    ? "border-amber-200 bg-amber-50 text-amber-950"
                    : "border-slate-200 bg-slate-50 text-slate-700"
                }`}
              >
                <History className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-75" />
                <div className="min-w-0">
                  <div className="font-medium">
                    {matchedField === "old_name"
                      ? "Matched via former registered name"
                      : "Former registered name"}
                  </div>
                  <div className="mt-0.5 break-words">{company.oldName}</div>
                </div>
              </div>
            )}
          </div>

          {/* Copyable CIN box */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
              Corporate Identification Number (CIN)
            </div>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono-tabular break-all text-base font-semibold text-slate-900">
                {company.companyNumber}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition hover:border-blue-300 hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy CIN
                  </>
                )}
              </button>
              <span role="status" className="sr-only">
                {copied ? `Copied CIN ${company.companyNumber}` : ""}
              </span>
            </div>
          </div>

          {/* Master details */}
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Key Details
            </h3>
            <dl className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                <dt className="text-slate-500">Registered state</dt>
                <dd className="text-right font-medium text-slate-900">
                  {company.state}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                <dt className="text-slate-500">Date of incorporation</dt>
                <dd className="tabular-nums text-right font-medium text-slate-900">
                  {formatDate(company.incorporated)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                <dt className="text-slate-500">Paid-up capital</dt>
                <dd className="tabular-nums text-right">
                  <div className="font-medium text-slate-900">
                    {formatCapitalShort(company.paidUpCapitalInr)}
                  </div>
                  <div className="text-xs text-slate-500">
                    {formatCapitalFull(company.paidUpCapitalInr)}
                  </div>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                <dt className="text-slate-500">Status</dt>
                <dd>
                  <StatusBadge status={company.status} size="xs" />
                </dd>
              </div>
            </dl>
          </section>

          {/* Factual CIN structural breakdown */}
          {cinParts && (
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                CIN Structure Breakdown
              </h3>
              <dl className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-slate-200 p-3">
                  <dt className="text-[11px] font-medium text-slate-500">
                    Listing Status
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-slate-900">
                    {cinParts.listingStatus}
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <dt className="text-[11px] font-medium text-slate-500">
                    Company Class
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-slate-900">
                    {cinParts.companyType}
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <dt className="text-[11px] font-medium text-slate-500">
                    Industry Code Segment
                  </dt>
                  <dd className="font-mono-tabular mt-0.5 text-sm font-medium text-slate-900">
                    {cinParts.nicCode}
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <dt className="text-[11px] font-medium text-slate-500">
                    State Code
                  </dt>
                  <dd className="font-mono-tabular mt-0.5 text-sm font-medium text-slate-900">
                    {cinParts.stateCode}
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <dt className="text-[11px] font-medium text-slate-500">
                    Incorporation Year
                  </dt>
                  <dd className="font-mono-tabular mt-0.5 text-sm font-medium text-slate-900">
                    {cinParts.incorporationYear}
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <dt className="text-[11px] font-medium text-slate-500">
                    Registration Sequence
                  </dt>
                  <dd className="font-mono-tabular mt-0.5 text-sm font-medium text-slate-900">
                    {cinParts.registrationNumber}
                  </dd>
                </div>
              </dl>
            </section>
          )}

          <p className="rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600">
            Showing the complete record available in the FileSure sample CSV.
            Directors, registered office addresses, and filings are not included
            in this dataset.
          </p>
        </div>
      </aside>
    </div>
  );
}
