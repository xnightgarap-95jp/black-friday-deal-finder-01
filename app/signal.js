// Deal signals: the math and the verdict badge for one deal.
// The verdict label itself is assigned in deals.js from the evidence the
// source gave (a source calling a price an all-time low, a deep cut, or a
// small one). This module only computes the numbers and turns the stored
// verdict into a badge, so no signal is ever invented by the arithmetic.

export const VERDICT_ORDER = { "NEW LOW": 0, "STRONG": 1, "ROUTINE": 2 };

export const VERDICT_TEXT = {
  "NEW LOW": "New low",
  "STRONG": "Strong deal",
  "ROUTINE": "Routine sale",
};

// Whole-percent discount, rounded down so the site never overstates a cut.
export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.floor(((deal.was - deal.price) / deal.was) * 100);
}

export function saving(deal) {
  return Math.max(0, round2(deal.was - deal.price));
}

export function round2(n) {
  return Math.round(n * 100) / 100;
}

export function formatPrice(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

export function signalOf(deal) {
  return {
    pct: discountPct(deal),
    save: saving(deal),
    verdict: deal.verdict,
    label: VERDICT_TEXT[deal.verdict] || deal.verdict,
    tone: deal.verdict === "NEW LOW" ? "low" : deal.verdict === "STRONG" ? "strong" : "routine",
  };
}

// One line a shopper can act on: what the verdict means, in plain words.
export function verdictLine(deal) {
  const s = signalOf(deal);
  if (deal.verdict === "NEW LOW") {
    return "Lowest price the sources have seen for this product.";
  }
  if (deal.verdict === "STRONG") {
    return s.pct + "% off a real usual price of " + formatPrice(deal.was) + ".";
  }
  return "A small cut of " + s.pct + "%; check again on Cyber Monday before buying.";
}
