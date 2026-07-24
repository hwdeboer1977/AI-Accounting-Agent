"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import AppShell from "../../../components/AppShell";
import DocViewer from "../../../components/DocViewer";
import { StatusBadge, PathBadge } from "../../../components/Badge";
import { getInvoice, patchInvoice, bookInvoice, exportMoneybird } from "../../../lib/api";
import { euro, pct, confidenceTone } from "../../../lib/format";

const FIELDS = [
  ["vendor", "Vendor", "text"],
  ["invoice_number", "Invoice number", "text"],
  ["invoice_date", "Date", "text"],
  ["description", "Description", "text"],
  ["amount_excl_vat", "Amount excl. VAT", "number"],
  ["vat_amount", "VAT amount", "number"],
  ["vat_rate", "VAT rate", "text"],
  ["amount_incl_vat", "Amount incl. VAT", "number"],
  ["category", "Category", "text"],
  ["subcategory", "Subcategory", "text"],
  ["payment_method", "Payment method", "text"],
];

export default function ReviewPage() {
  return (
    <AppShell>
      <Review />
    </AppShell>
  );
}

function Review() {
  const { id } = useParams();
  const [inv, setInv] = useState(null);
  const [form, setForm] = useState({});
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modal, setModal] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const data = await getInvoice(id);
    setInv(data);
    setForm(Object.fromEntries(FIELDS.map(([k]) => [k, data[k] ?? ""])));
  }, [id]);

  useEffect(() => {
    load().catch((e) => setError(e.message));
  }, [load]);

  useEffect(() => {
    if (inv?.status !== "processing") return;
    const t = setInterval(() => load().catch(() => {}), 1500);
    return () => clearInterval(t);
  }, [inv, load]);

  function setField(k, v) {
    setForm((f) => ({ ...f, [k]: v }));
    setDirty(true);
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      await patchInvoice(id, form);
      await load();
      setDirty(false);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function book() {
    if (dirty) await save();
    await bookInvoice(id);
    await load();
  }

  async function doExport() {
    const res = await exportMoneybird(id);
    setModal(res);
  }

  if (!inv) return <div className="p-8 text-fg-faint">Loading…</div>;

  return (
    <div className="flex h-screen flex-col">
      {/* top bar */}
      <div className="flex items-center justify-between border-b border-hair bg-ink-1 px-6 py-3">
        <div className="flex items-center gap-3">
          <Link href="/inbox" className="text-fg-faint transition hover:text-fg">
            ← Inbox
          </Link>
          <span className="text-hair2">/</span>
          <h1 className="font-display text-lg text-fg">{inv.vendor || "Untitled invoice"}</h1>
          <StatusBadge status={inv.status} />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={doExport}
            className="rounded-xl border border-hair2 bg-ink-2 px-3 py-1.5 text-sm font-medium text-fg transition hover:border-brand/50 hover:bg-ink-3"
          >
            Export to Moneybird
          </button>
          {inv.status !== "booked" ? (
            <button
              onClick={book}
              className="rounded-xl bg-good px-4 py-1.5 text-sm font-semibold text-white transition hover:brightness-110"
            >
              Book
            </button>
          ) : (
            <span className="rounded-xl bg-good/12 px-3 py-1.5 text-sm font-semibold text-good ring-1 ring-good/30">
              ✓ Booked
            </span>
          )}
        </div>
      </div>

      {/* split pane */}
      <div className="grid flex-1 grid-cols-2 overflow-hidden">
        <div className="border-r border-hair">
          <DocViewer id={id} mimeType={inv.mime_type} />
        </div>

        <div className="overflow-y-auto bg-ink-1">
          <div className="flex items-center justify-between border-b border-hair px-6 py-4">
            <PathBadge path={inv.processing_path} />
            <div className="text-sm">
              <span className="text-fg-faint">Confidence </span>
              <span className={`font-semibold ${confidenceTone(inv.confidence_overall)}`}>
                {pct(inv.confidence_overall)}
              </span>
            </div>
          </div>

          {error && <p className="px-6 pt-4 text-sm text-bad">{error}</p>}

          <div className="space-y-4 px-6 py-5">
            {FIELDS.map(([key, label, type]) => (
              <div key={key}>
                <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-fg-faint">
                  {label}
                </label>
                <input
                  type={type}
                  step={type === "number" ? "0.01" : undefined}
                  value={form[key] ?? ""}
                  onChange={(e) => setField(key, e.target.value)}
                  className="w-full rounded-xl border border-hair2 bg-ink px-3 py-2.5 text-sm text-fg outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/25"
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between border-t border-hair px-6 py-4">
            <span className="text-sm text-fg-muted">
              Total incl. VAT{" "}
              <span className="font-semibold text-fg">{euro(form.amount_incl_vat)}</span>
            </span>
            <button
              onClick={save}
              disabled={!dirty || saving}
              className="rounded-xl border border-hair2 px-3 py-1.5 text-sm font-medium text-fg transition hover:border-brand/50 hover:bg-ink-3 disabled:opacity-50"
            >
              {saving ? "Saving…" : dirty ? "Save changes" : "Saved"}
            </button>
          </div>

          <HistorySection corrections={inv.corrections} />
        </div>
      </div>

      {modal && <MoneybirdModal data={modal} onClose={() => setModal(null)} />}
    </div>
  );
}

function HistorySection({ corrections = [] }) {
  return (
    <div className="border-t border-hair px-6 py-5">
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-fg-faint">
        Audit trail
      </h3>
      {corrections.length === 0 ? (
        <p className="text-sm text-fg-faint">No manual corrections yet.</p>
      ) : (
        <ul className="space-y-2">
          {corrections.map((c, i) => (
            <li key={i} className="text-sm text-fg-muted">
              <span className="font-medium text-fg">{c.field}</span>:{" "}
              <span className="text-bad line-through">{c.old_value || "∅"}</span> →{" "}
              <span className="text-good">{c.new_value || "∅"}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function MoneybirdModal({ data, onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-hair2 bg-ink-1 p-6 shadow-card"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-lg text-fg">Moneybird export (mocked)</h3>
          <button onClick={onClose} className="text-fg-faint transition hover:text-fg">
            ✕
          </button>
        </div>
        <p className="mb-3 text-sm text-fg-muted">{data.message}</p>
        <pre className="max-h-80 overflow-auto rounded-xl border border-hair bg-ink-2 p-4 font-mono text-xs text-brand-2">
          {JSON.stringify(data.payload, null, 2)}
        </pre>
      </div>
    </div>
  );
}
