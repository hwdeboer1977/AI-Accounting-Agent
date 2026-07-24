// apps/api/src/pipeline/ubl.js
// Parse a UBL 2.x Invoice XML directly into our field shape — no LLM needed.
// This is the "structured data in, booked without AI" path.
import { XMLParser } from "fast-xml-parser";
import { inferRate } from "./vat.js";

const parser = new XMLParser({
  ignoreAttributes: false,
  removeNSPrefix: true, // strip cbc:/cac: so we can read plain tag names
});

export function looksLikeUbl(text) {
  return /<Invoice[\s>]/.test(text) && /urn:oasis:names:specification:ubl/.test(text);
}

// Read a possibly-namespaced, possibly-attributed leaf value.
function val(node) {
  if (node == null) return null;
  if (typeof node === "object") return node["#text"] ?? null;
  return node;
}

export function parseUbl(xml) {
  const doc = parser.parse(xml);
  const inv = doc.Invoice || {};

  const supplier =
    inv.AccountingSupplierParty?.Party?.PartyName?.Name ??
    inv.AccountingSupplierParty?.Party?.PartyLegalEntity?.RegistrationName;

  const totals = inv.LegalMonetaryTotal || {};
  const taxTotal = inv.TaxTotal || {};
  const taxSub = [].concat(taxTotal.TaxSubtotal || [])[0] || {};

  const amount_incl_vat = num(val(totals.TaxInclusiveAmount));
  const amount_excl_vat = num(val(totals.TaxExclusiveAmount));
  const vat_amount = num(val(taxTotal.TaxAmount));
  const ratePct = num(val(taxSub.TaxCategory?.Percent));

  const currency =
    attr(totals.TaxInclusiveAmount, "currencyID") ??
    inv.DocumentCurrencyCode ??
    "EUR";

  const vat_rate =
    ratePct != null
      ? `${ratePct}%`
      : amount_incl_vat != null && amount_excl_vat != null
      ? inferRate(amount_incl_vat, amount_excl_vat)
      : "onbekend";

  return {
    vendor: val(supplier) || "Onbekende leverancier",
    invoice_number: val(inv.ID) ?? null,
    invoice_date: val(inv.IssueDate) ?? null,
    date: val(inv.IssueDate) ?? null,
    description:
      val([].concat(inv.InvoiceLine || [])[0]?.Item?.Name) ||
      "UBL e-factuur",
    amount_incl_vat,
    amount_excl_vat,
    vat_amount,
    vat_rate,
    currency: typeof currency === "string" ? currency : "EUR",
    category: "Uncategorized",
    subcategory: "",
    payment_method: null,
    notes: "Geparsed uit UBL zonder AI.",
    confidence_overall: 1.0,
  };
}

function num(v) {
  if (v == null) return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : n;
}
function attr(node, name) {
  return node && typeof node === "object" ? node[`@_${name}`] : null;
}
