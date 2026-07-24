// apps/api/src/pipeline/router.js
// Route an uploaded document by type and record which path was taken.
// The `processing_path` label is surfaced in the UI — it communicates
// engineering maturity ("UBL detected — booked without AI") at a glance.
import fs from "fs";
import path from "path";
import Tesseract from "tesseract.js";
import { extractText, getDocumentProxy } from "unpdf";
import { extractFromText } from "./extract.js";
import { reconcile } from "./vat.js";
import { looksLikeUbl, parseUbl } from "./ubl.js";

const PATHS = {
  ubl: "UBL detected — booked without AI",
  pdf: "Born-digital PDF — text layer + AI",
  image: "Scan/photo — OCR + AI",
};

// Returns { input_type, processing_path, fields, raw }
export async function processDocument(storagePath, mimeType, originalName) {
  const ext = path.extname(originalName || storagePath).toLowerCase();
  const isXml = mimeType?.includes("xml") || ext === ".xml" || ext === ".ubl";
  const isPdf = mimeType === "application/pdf" || ext === ".pdf";

  // 1) UBL e-invoice — parse structured data directly, no LLM.
  if (isXml) {
    const xml = fs.readFileSync(storagePath, "utf8");
    if (looksLikeUbl(xml)) {
      const fields = normalize(parseUbl(xml));
      return { input_type: "ubl", processing_path: PATHS.ubl, fields, raw: fields };
    }
    // Non-UBL XML: fall through to text extraction.
    const raw = await extractFromText(xml);
    return { input_type: "pdf", processing_path: PATHS.pdf, fields: normalize(raw), raw };
  }

  // 2) Born-digital PDF — pull the text layer, then LLM.
  if (isPdf) {
    let text = "";
    try {
      const buffer = fs.readFileSync(storagePath);
      const pdf = await getDocumentProxy(new Uint8Array(buffer));
      ({ text } = await extractText(pdf, { mergePages: true }));
    } catch (err) {
      // Corrupt/scanned PDF with no usable text layer — fall through to OCR.
      console.warn(`PDF text extraction failed (${err.message}); falling back to OCR`);
    }
    if (text && text.trim().length > 20) {
      const raw = await extractFromText(text);
      return { input_type: "pdf", processing_path: PATHS.pdf, fields: normalize(raw), raw };
    }
    // Scanned PDF with no text layer → OCR the file as an image.
    const text2 = await runOcr(storagePath);
    const raw = await extractFromText(text2);
    return { input_type: "image", processing_path: PATHS.image, fields: normalize(raw), raw };
  }

  // 3) Photo / scan — OCR then LLM.
  const text = await runOcr(storagePath);
  const raw = await extractFromText(text);
  return { input_type: "image", processing_path: PATHS.image, fields: normalize(raw), raw };
}

// Reuse of the original bot's OCR step (src/telegramBot.js runOcr).
export async function runOcr(imagePath) {
  const { data } = await Tesseract.recognize(imagePath, "eng");
  return data.text;
}

// Reconcile VAT math and guarantee a canonical field set.
function normalize(fields) {
  const vat = reconcile(fields);
  return { ...fields, ...vat };
}
