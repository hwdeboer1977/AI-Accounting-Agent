// apps/api/samples/generate-pdf.mjs
// Generates a born-digital PDF (real text layer) so the "PDF — text layer + AI"
// path is demoable without a scanner. Run: node samples/generate-pdf.mjs
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import PDFDocument from "pdfkit";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(__dirname, "sample-invoice.pdf");

const lines = [
  ["DesignStudio Amsterdam B.V.", 18],
  ["Factuur / Invoice", 13],
  ["", 8],
  ["Factuurnummer: DS-2026-0117", 12],
  ["Datum: 2026-07-11", 12],
  ["Omschrijving: Logo & huisstijl ontwerp", 12],
  ["", 8],
  ["Bedrag excl. btw:   EUR 800.00", 12],
  ["BTW 21%:            EUR 168.00", 12],
  ["Totaal incl. btw:   EUR 968.00", 12],
  ["", 8],
  ["Betaalwijze: Bankoverschrijving", 12],
];

const doc = new PDFDocument({ size: "A4", margin: 64 });
doc.pipe(fs.createWriteStream(out)).on("finish", () => console.log("📄 Wrote", out));
doc.font("Helvetica");
for (const [text, size] of lines) {
  doc.fontSize(size).text(text || " ");
}
doc.end();
