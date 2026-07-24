// apps/api/src/routes.js
import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { v4 as uuid } from "uuid";
import { config } from "./config.js";
import { login, authMiddleware } from "./auth.js";
import { buildMoneybirdPayload } from "./moneybird.js";
import { processDocument } from "./pipeline/router.js";
import * as store from "./store.js";

fs.mkdirSync(config.storageDir, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, config.storageDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname) || "";
      cb(null, `${uuid()}${ext}`);
    },
  }),
  limits: { fileSize: 15 * 1024 * 1024 },
});

export const router = express.Router();

// --- auth (public) ---
router.post("/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  const result = login(email, password);
  if (!result) return res.status(401).json({ error: "Invalid credentials" });
  res.json(result);
});

// Everything below requires a token.
router.use(authMiddleware);

// --- upload + async processing (submit-and-poll) ---
router.post("/invoices", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });

  const source = req.body?.source || "web";
  const invoice = store.createInvoice({
    source,
    original_filename: req.file.originalname,
    storage_path: path.basename(req.file.path),
    mime_type: req.file.mimetype,
  });

  // Respond immediately; process in the background.
  res.status(202).json({ id: invoice.id, status: invoice.status });

  processInBackground(invoice, req.file.path);
});

async function processInBackground(invoice, absPath) {
  try {
    const result = await processDocument(
      absPath,
      invoice.mime_type,
      invoice.original_filename
    );
    store.applyExtraction(invoice.id, result);
    console.log(`✅ Processed ${invoice.id} via "${result.processing_path}"`);
  } catch (err) {
    console.error(`❌ Processing failed for ${invoice.id}:`, err.message);
    store.markError(invoice.id, err.message);
  }
}

// --- list / detail ---
router.get("/invoices", (req, res) => {
  const { status } = req.query;
  res.json(store.listInvoices({ status }));
});

router.get("/invoices/:id", (req, res) => {
  const invoice = store.getInvoice(req.params.id);
  if (!invoice) return res.status(404).json({ error: "Not found" });
  res.json({
    ...invoice,
    corrections: store.getCorrections(invoice.id),
    extractions: store.getExtractions(invoice.id),
  });
});

// --- serve the original document (review left pane) ---
router.get("/invoices/:id/file", (req, res) => {
  const invoice = store.getInvoice(req.params.id);
  if (!invoice || !invoice.storage_path) {
    return res.status(404).json({ error: "Not found" });
  }
  const abs = path.join(config.storageDir, invoice.storage_path);
  if (!fs.existsSync(abs)) return res.status(404).json({ error: "File missing" });
  if (invoice.mime_type) res.type(invoice.mime_type);
  res.sendFile(abs);
});

// --- human corrections ---
router.patch("/invoices/:id", (req, res) => {
  const result = store.updateFields(req.params.id, req.body || {});
  if (!result) return res.status(404).json({ error: "Not found" });
  res.json(result.invoice);
});

// --- book ---
router.post("/invoices/:id/book", (req, res) => {
  const invoice = store.getInvoice(req.params.id);
  if (!invoice) return res.status(404).json({ error: "Not found" });
  res.json(store.bookInvoice(invoice.id));
});

// --- mocked Moneybird export ---
router.post("/invoices/:id/export-moneybird", (req, res) => {
  const invoice = store.getInvoice(req.params.id);
  if (!invoice) return res.status(404).json({ error: "Not found" });
  res.json({
    mocked: true,
    message: "Payload built. Connect a real Moneybird token to POST it.",
    payload: buildMoneybirdPayload(invoice),
  });
});

// --- dashboard ---
router.get("/dashboard/summary", (req, res) => {
  const month = req.query.month || new Date().toISOString().slice(0, 7);
  res.json(store.dashboardSummary(month));
});

router.get("/dashboard/months", (_req, res) => {
  res.json(store.availableMonths());
});
