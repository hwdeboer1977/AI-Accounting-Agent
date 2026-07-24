import { STATUS } from "../lib/format";

export function StatusBadge({ status }) {
  const s = STATUS[status] || { label: status, cls: "bg-ink-2 text-fg-muted ring-hair" };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${s.cls}`}
    >
      {status === "processing" && (
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
      )}
      {s.label}
    </span>
  );
}

// The showcase label: how the document was routed.
export function PathBadge({ path }) {
  if (!path) return null;
  const noAi = /without AI/i.test(path);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[11px] ring-1 ring-inset ${
        noAi
          ? "bg-brand/12 text-brand-2 ring-brand/25"
          : "bg-ink-2 text-fg-muted ring-hair"
      }`}
    >
      {noAi ? "⚡" : "🤖"} {path}
    </span>
  );
}
