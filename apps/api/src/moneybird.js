// apps/api/src/moneybird.js
// Build the payload a real Moneybird "create purchase invoice" call would take.
// For the demo we return it (no network call) so the UI can prove the integration
// point is correctly shaped. https://developer.moneybird.com/api/documents_purchase_invoices/
export function buildMoneybirdPayload(invoice) {
  const taxRateLabels = { "21%": "21% BTW", "9%": "9% BTW", "0%": "0% BTW" };
  return {
    // Endpoint the real integration would POST to:
    _endpoint: "POST /api/v2/{administration_id}/documents/purchase_invoices.json",
    purchase_invoice: {
      contact: { company_name: invoice.vendor || "Unknown vendor" },
      reference: invoice.invoice_number || null,
      date: invoice.invoice_date || null,
      currency: invoice.currency || "EUR",
      prices_are_incl_tax: false,
      details_attributes: [
        {
          description: invoice.description || "Invoice",
          price: invoice.amount_excl_vat ?? 0,
          amount: "1",
          tax_rate: taxRateLabels[normalizeRate(invoice.vat_rate)] || "21% BTW",
          // In a real call this maps to a ledger account chosen from the category.
          ledger_account: categoryToLedger(invoice.category),
        },
      ],
    },
  };
}

function normalizeRate(rate) {
  if (!rate) return "21%";
  const s = String(rate).replace(/\s/g, "");
  if (s.startsWith("21")) return "21%";
  if (s.startsWith("9")) return "9%";
  if (s.startsWith("0")) return "0%";
  return "21%";
}

function categoryToLedger(category) {
  const map = {
    Office: "Kantoorkosten",
    Software: "Automatiseringskosten",
    Travel: "Reiskosten",
    Marketing: "Reclame- en advertentiekosten",
  };
  return map[category] || "Algemene kosten";
}
