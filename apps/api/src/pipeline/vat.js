// apps/api/src/pipeline/vat.js
// Dutch VAT (BTW) helpers: rates 21% / 9% / 0%.

export const DUTCH_RATES = [21, 9, 0];

// Given incl + excl, infer the rate label; snap to a Dutch rate when close.
export function inferRate(amountIncl, amountExcl) {
  const excl = Number(amountExcl);
  const incl = Number(amountIncl);
  if (!excl || Number.isNaN(excl) || Number.isNaN(incl)) return "onbekend";
  const pct = ((incl - excl) / excl) * 100;
  for (const r of DUTCH_RATES) {
    if (Math.abs(pct - r) < 1) return `${r}%`;
  }
  return `${pct.toFixed(1)}%`;
}

// Fill in whichever of incl/excl/vat is missing, using the others.
// Returns a normalized { amount_incl_vat, amount_excl_vat, vat_amount, vat_rate }.
export function reconcile({ amount_incl_vat, amount_excl_vat, vat_amount, vat_rate }) {
  let incl = toNum(amount_incl_vat);
  let excl = toNum(amount_excl_vat);
  let vat = toNum(vat_amount);
  const ratePct = parseRate(vat_rate);

  if (incl != null && excl != null && vat == null) vat = incl - excl;
  else if (incl != null && vat != null && excl == null) excl = incl - vat;
  else if (excl != null && vat != null && incl == null) incl = excl + vat;
  else if (incl != null && excl == null && vat == null && ratePct != null) {
    excl = incl / (1 + ratePct / 100);
    vat = incl - excl;
  } else if (excl != null && incl == null && vat == null && ratePct != null) {
    vat = excl * (ratePct / 100);
    incl = excl + vat;
  }

  return {
    amount_incl_vat: r2(incl),
    amount_excl_vat: r2(excl),
    vat_amount: r2(vat),
    vat_rate: vat_rate || (incl != null && excl != null ? inferRate(incl, excl) : "onbekend"),
  };
}

function toNum(v) {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(String(v).replace(",", "."));
  return Number.isNaN(n) ? null : n;
}
function parseRate(rate) {
  if (rate == null) return null;
  const m = String(rate).match(/([\d.]+)/);
  return m ? Number(m[1]) : null;
}
function r2(v) {
  return v == null ? null : Math.round(v * 100) / 100;
}
