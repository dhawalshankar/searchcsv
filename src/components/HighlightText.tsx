import { escapeRegExp } from "@/lib/search/normalize";

interface HighlightTextProps {
  text: string;
  terms: string[];
  className?: string;
}

/**
 * Highlights matched query terms safely using escaped regexes.
 * Never mutates the underlying official string and avoids Fuse index-shift bugs.
 */
export function HighlightText({
  text,
  terms,
  className = "",
}: HighlightTextProps) {
  const cleaned = terms
    .map((t) => t.trim())
    .filter((t) => t.length >= 2)
    .sort((a, b) => b.length - a.length);

  if (cleaned.length === 0) {
    return <span className={className}>{text}</span>;
  }

  const pattern = cleaned.map(escapeRegExp).join("|");
  const regex = new RegExp(`(${pattern})`, "gi");
  const parts = text.split(regex);
  const exactSet = new Set(cleaned.map((t) => t.toLowerCase()));

  return (
    <span className={className}>
      {parts.map((part, idx) =>
        exactSet.has(part.toLowerCase()) ? (
          <mark
            key={`${idx}-${part}`}
            className="rounded-[3px] bg-amber-100 px-0.5 text-slate-950"
          >
            {part}
          </mark>
        ) : (
          <span key={idx}>{part}</span>
        )
      )}
    </span>
  );
}
