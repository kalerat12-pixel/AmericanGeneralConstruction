/**
 * Prints the price at every discount boundary — run after editing src/config/pricing.ts:
 *   npx tsx scripts/check-pricing.ts
 */
import { computeTotals } from "../src/config/pricing";

const fmt = (c: number) => `$${(c / 100).toFixed(2)}`;
for (const q of [1, 9, 10, 11, 12, 49, 50, 99, 100, 250, 1000, 0, 1001, 2.5]) {
  const t = computeTotals(q);
  console.log(
    String(q).padStart(5),
    t
      ? `${t.tier.id.padEnd(9)} unit ${fmt(t.unitCents)}  subtotal ${fmt(t.subtotalCents)}  saved ${fmt(t.savingsCents)}  shipping ${t.shippingCents ? fmt(t.shippingCents) : "FREE "}  total ${fmt(t.totalCents)}`
      : "rejected",
  );
}
