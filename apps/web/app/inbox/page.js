"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import AppShell from "../../components/AppShell";
import { StatusBadge, PathBadge } from "../../components/Badge";
import { listInvoices, uploadInvoice } from "../../lib/api";
import { euro } from "../../lib/format";

export default function InboxPage() {
  return (
    <AppShell>
      <Inbox />
    </AppShell>
  );
}

function Inbox() {
  const [invoices, setInvoices] = useState([]);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef();

  const refresh = useCallback(async () => {
    try {
      setInvoices(await listInvoices());
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const anyProcessing = invoices.some((i) => i.status === "processing");
    if (!anyProcessing) return;
    const t = setInterval(refresh, 1500);
    return () => clearInterval(t);
  }, [invoices, refresh]);

  async function handleFiles(files) {
    setError("");
    setUploading(true);
    try {
      for (const file of files) await uploadInvoice(file);
      await refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-8 py-8">
      <header className="mb-6 flex items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Inbox</span>
          <h1 className="font-display mt-1.5 text-3xl text-fg">Your invoices</h1>
          <p className="mt-1 text-sm text-fg-muted">
            Upload a PDF, UBL e-invoice, or a photo of a receipt.
          </p>
        </div>
        <span className="text-xs text-fg-faint">Also available via email-in (coming soon)</span>
      </header>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles([...e.dataTransfer.files]);
        }}
        onClick={() => inputRef.current?.click()}
        className={`mb-6 cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center transition ${
          dragOver
            ? "border-brand bg-brand/10"
            : "border-hair2 bg-ink-1 hover:border-brand/50 hover:bg-ink-2"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.xml,.ubl,image/*"
          className="hidden"
          onChange={(e) => handleFiles([...e.target.files])}
        />
        <div className="text-3xl">{uploading ? "⏳" : "⬆️"}</div>
        <p className="mt-2 text-sm font-medium text-fg">
          {uploading ? "Uploading…" : "Drag & drop or click to upload"}
        </p>
        <p className="text-xs text-fg-faint">PDF · UBL/XML · JPG · PNG</p>
      </div>

      {error && <p className="mb-4 text-sm text-bad">{error}</p>}

      <div className="overflow-hidden rounded-2xl border border-hair bg-ink-1">
        <table className="w-full text-sm">
          <thead className="border-b border-hair text-left text-xs uppercase tracking-wide text-fg-faint">
            <tr>
              <th className="px-5 py-3 font-medium">Vendor</th>
              <th className="px-5 py-3 font-medium">Date</th>
              <th className="px-5 py-3 text-right font-medium">Amount</th>
              <th className="px-5 py-3 font-medium">Path</th>
              <th className="px-5 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hair">
            {invoices.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center text-fg-faint">
                  No invoices yet — upload one above.
                </td>
              </tr>
            )}
            {invoices.map((inv) => (
              <tr key={inv.id} className="transition hover:bg-ink-2">
                <td className="px-5 py-3.5">
                  <Link
                    href={`/invoices/${inv.id}`}
                    className="font-medium text-fg transition hover:text-brand-2"
                  >
                    {inv.vendor || <span className="text-fg-faint">Processing…</span>}
                  </Link>
                  <div className="text-xs text-fg-faint">{inv.original_filename}</div>
                </td>
                <td className="px-5 py-3.5 text-fg-muted">{inv.invoice_date || "—"}</td>
                <td className="px-5 py-3.5 text-right tabular-nums text-fg">
                  {euro(inv.amount_incl_vat)}
                </td>
                <td className="px-5 py-3.5">
                  <PathBadge path={inv.processing_path} />
                </td>
                <td className="px-5 py-3.5">
                  <StatusBadge status={inv.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
