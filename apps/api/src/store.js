// apps/api/src/store.js
// All SQL for the domain lives here as small functions over the db helpers.
import { v4 as uuid } from "uuid";
import { get, all, run } from "./db.js";

const now = () => new Date().toISOString();

// Fields a human is allowed to edit on the review screen.
export const EDITABLE_FIELDS = [
  "vendor",
  "invoice_number",
  "invoice_date",
  "description",
  "amount_incl_vat",
  "amount_excl_vat",
  "vat_rate",
  "vat_amount",
  "currency",
  "category",
  "subcategory",
  "payment_method",
];

// --- invoices ---

export function createInvoice({
  source = "web",
  original_filename,
  storage_path,
  mime_type,
}) {
  const id = uuid();
  run(
    `INSERT INTO invoices (id, created_at, source, status, original_filename, storage_path, mime_type)
     VALUES (?, ?, ?, 'processing', ?, ?, ?)`,
    id,
    now(),
    source,
    original_filename,
    storage_path,
    mime_type
  );
  return getInvoice(id);
}

export function getInvoice(id) {
  return get(`SELECT * FROM invoices WHERE id = ?`, id);
}

export function listInvoices({ status } = {}) {
  if (status) {
    return all(
      `SELECT * FROM invoices WHERE status = ? ORDER BY created_at DESC`,
      status
    );
  }
  return all(`SELECT * FROM invoices ORDER BY created_at DESC`);
}

// Write the machine result: fills fields, records an immutable extraction snapshot,
// and moves the invoice to `review`.
export function applyExtraction(id, { fields, input_type, processing_path, raw }) {
  run(
    `UPDATE invoices SET
       status = 'review',
       input_type = ?,
       processing_path = ?,
       vendor = ?, invoice_number = ?, invoice_date = ?, description = ?,
       amount_incl_vat = ?, amount_excl_vat = ?, vat_rate = ?, vat_amount = ?,
       currency = ?, category = ?, subcategory = ?, payment_method = ?,
       confidence_overall = ?
     WHERE id = ?`,
    input_type,
    processing_path,
    fields.vendor ?? null,
    fields.invoice_number ?? null,
    fields.invoice_date ?? fields.date ?? null,
    fields.description ?? null,
    numOrNull(fields.amount_incl_vat),
    numOrNull(fields.amount_excl_vat),
    fields.vat_rate ?? null,
    numOrNull(fields.vat_amount),
    fields.currency ?? "EUR",
    fields.category ?? null,
    fields.subcategory ?? null,
    fields.payment_method ?? null,
    numOrNull(fields.confidence_overall),
    id
  );

  run(
    `INSERT INTO extractions (id, invoice_id, raw_json, created_at) VALUES (?, ?, ?, ?)`,
    uuid(),
    id,
    JSON.stringify(raw ?? fields),
    now()
  );
  return getInvoice(id);
}

export function markError(id, message) {
  run(
    `UPDATE invoices SET status = 'error', error_message = ? WHERE id = ?`,
    String(message).slice(0, 500),
    id
  );
  return getInvoice(id);
}

// Apply human edits, logging each changed field to `corrections`.
export function updateFields(id, updates) {
  const current = getInvoice(id);
  if (!current) return null;

  const changed = [];
  for (const field of EDITABLE_FIELDS) {
    if (!(field in updates)) continue;
    const oldVal = current[field];
    const newVal = updates[field];
    if (String(oldVal ?? "") === String(newVal ?? "")) continue;

    run(`UPDATE invoices SET ${field} = ? WHERE id = ?`, newVal ?? null, id);
    run(
      `INSERT INTO corrections (id, invoice_id, field, old_value, new_value, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      uuid(),
      id,
      field,
      oldVal === null || oldVal === undefined ? null : String(oldVal),
      newVal === null || newVal === undefined ? null : String(newVal),
      now()
    );
    changed.push(field);
  }
  return { invoice: getInvoice(id), changed };
}

export function bookInvoice(id) {
  run(
    `UPDATE invoices SET status = 'booked', booked_at = ? WHERE id = ?`,
    now(),
    id
  );
  return getInvoice(id);
}

export function getCorrections(id) {
  return all(
    `SELECT field, old_value, new_value, created_at
     FROM corrections WHERE invoice_id = ? ORDER BY created_at ASC`,
    id
  );
}

export function getExtractions(id) {
  return all(
    `SELECT raw_json, created_at FROM extractions WHERE invoice_id = ? ORDER BY created_at ASC`,
    id
  );
}

// --- dashboard ---
// Aggregate over booked invoices in a given YYYY-MM (by invoice_date).
export function dashboardSummary(month) {
  const like = `${month}%`;
  const rows = all(
    `SELECT * FROM invoices
     WHERE status = 'booked' AND invoice_date LIKE ?`,
    like
  );

  const summary = {
    month,
    count: rows.length,
    total_incl_vat: 0,
    total_excl_vat: 0,
    total_vat: 0,
    vat_breakdown: { "21%": 0, "9%": 0, "0%": 0, other: 0 },
    categories: {},
  };

  for (const r of rows) {
    summary.total_incl_vat += r.amount_incl_vat || 0;
    summary.total_excl_vat += r.amount_excl_vat || 0;
    summary.total_vat += r.vat_amount || 0;

    const rate = normalizeRate(r.vat_rate);
    if (rate in summary.vat_breakdown) summary.vat_breakdown[rate] += r.vat_amount || 0;
    else summary.vat_breakdown.other += r.vat_amount || 0;

    const cat = r.category || "Uncategorized";
    summary.categories[cat] = (summary.categories[cat] || 0) + (r.amount_excl_vat || 0);
  }

  round2(summary, ["total_incl_vat", "total_excl_vat", "total_vat"]);
  round2(summary.vat_breakdown, Object.keys(summary.vat_breakdown));
  round2(summary.categories, Object.keys(summary.categories));
  return summary;
}

// List of YYYY-MM strings that have booked invoices (for the dashboard month picker).
export function availableMonths() {
  return all(
    `SELECT DISTINCT substr(invoice_date, 1, 7) AS month
     FROM invoices WHERE status = 'booked' AND invoice_date IS NOT NULL
     ORDER BY month DESC`
  ).map((r) => r.month);
}

// --- helpers ---
function numOrNull(v) {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : n;
}

function normalizeRate(rate) {
  if (!rate) return "other";
  const s = String(rate).replace(/\s/g, "");
  if (s.startsWith("21")) return "21%";
  if (s.startsWith("9")) return "9%";
  if (s.startsWith("0")) return "0%";
  return "other";
}

function round2(obj, keys) {
  for (const k of keys) obj[k] = Math.round((obj[k] || 0) * 100) / 100;
}
