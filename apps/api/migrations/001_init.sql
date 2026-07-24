-- 001_init.sql
-- Audit-trail-first schema: keep the original file, the raw machine extraction,
-- and every human correction, so the invoice detail page can show full history.

CREATE TABLE IF NOT EXISTS invoices (
  id                 TEXT PRIMARY KEY,
  created_at         TEXT NOT NULL,
  booked_at          TEXT,

  source             TEXT NOT NULL DEFAULT 'web',   -- web | mobile
  status             TEXT NOT NULL DEFAULT 'processing', -- processing | review | booked | error
  input_type         TEXT,                          -- ubl | pdf | image
  processing_path    TEXT,                          -- human label shown in the UI
  error_message      TEXT,

  -- original document
  original_filename  TEXT,
  storage_path       TEXT,                          -- relative to STORAGE_DIR
  mime_type          TEXT,

  -- extracted / edited fields
  vendor             TEXT,
  invoice_number     TEXT,
  invoice_date       TEXT,
  description        TEXT,
  amount_incl_vat    REAL,
  amount_excl_vat    REAL,
  vat_rate           TEXT,
  vat_amount         REAL,
  currency           TEXT DEFAULT 'EUR',
  category           TEXT,
  subcategory        TEXT,
  payment_method     TEXT,
  confidence_overall REAL
);

-- Immutable snapshot of what the machine produced (before any human edit).
CREATE TABLE IF NOT EXISTS extractions (
  id          TEXT PRIMARY KEY,
  invoice_id  TEXT NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  raw_json    TEXT NOT NULL,
  created_at  TEXT NOT NULL
);

-- One row per field a human changed.
CREATE TABLE IF NOT EXISTS corrections (
  id          TEXT PRIMARY KEY,
  invoice_id  TEXT NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  field       TEXT NOT NULL,
  old_value   TEXT,
  new_value   TEXT,
  created_at  TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
CREATE INDEX IF NOT EXISTS idx_invoices_created ON invoices(created_at);
CREATE INDEX IF NOT EXISTS idx_extractions_invoice ON extractions(invoice_id);
CREATE INDEX IF NOT EXISTS idx_corrections_invoice ON corrections(invoice_id);
