import type { CompanyStatus } from "@/types/company";

const STATUS_STYLES: Record<
  CompanyStatus,
  { badge: string; dot: string }
> = {
  Active: {
    badge: "bg-emerald-50 text-emerald-800 border-emerald-200",
    dot: "bg-emerald-600",
  },
  Amalgamated: {
    badge: "bg-sky-50 text-sky-800 border-sky-200",
    dot: "bg-sky-600",
  },
  "Under Liquidation": {
    badge: "bg-amber-50 text-amber-900 border-amber-200",
    dot: "bg-amber-600",
  },
  "Strike Off": {
    badge: "bg-rose-50 text-rose-800 border-rose-200",
    dot: "bg-rose-600",
  },
};

export function StatusBadge({
  status,
  size = "sm",
}: {
  status: CompanyStatus;
  size?: "xs" | "sm";
}) {
  const styles = STATUS_STYLES[status];
  const sizing =
    size === "xs"
      ? "px-2 py-0.5 text-[11px] gap-1.5"
      : "px-2.5 py-1 text-xs gap-1.5";

  return (
    <span
      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full border font-medium leading-none ${sizing} ${styles.badge}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${styles.dot}`}
      />
      {status}
    </span>
  );
}

export function statusDotClass(status: CompanyStatus): string {
  return STATUS_STYLES[status].dot;
}
