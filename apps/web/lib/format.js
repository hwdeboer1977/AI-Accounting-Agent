// apps/web/lib/format.js
export const euro = (n) =>
  n === null || n === undefined || n === ""
    ? "—"
    : new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR" }).format(Number(n));

// Dark-theme status styles.
export const STATUS = {
  processing: { label: "Processing", cls: "bg-warn/12 text-warn ring-warn/25" },
  review: { label: "Needs review", cls: "bg-brand/15 text-brand-2 ring-brand/30" },
  booked: { label: "Booked", cls: "bg-good/12 text-good ring-good/30" },
  error: { label: "Error", cls: "bg-bad/12 text-bad ring-bad/30" },
};

export function confidenceTone(c) {
  if (c === null || c === undefined) return "text-fg-faint";
  if (c >= 0.85) return "text-good";
  if (c >= 0.6) return "text-warn";
  return "text-bad";
}

export const pct = (c) =>
  c === null || c === undefined ? "—" : `${Math.round(c * 100)}%`;
