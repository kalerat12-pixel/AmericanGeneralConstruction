/**
 * PRICING — the single source of truth for what things cost.
 *
 * Change prices, pack sizes or the shipping rate here. Everything (pricing
 * cards, the customizer, the server-side checkout total, Stripe line items and
 * emails) reads from this file. All amounts are in cents to avoid rounding bugs.
 *
 * The server never trusts a price sent by the browser: the checkout API looks up
 * the pack by `id` in this file and computes the total itself.
 */

export type PackId = "pack-20" | "pack-50" | "pack-100";

export interface Pack {
  id: PackId;
  /** Number of lids in the pack. */
  quantity: number;
  /** Price for the whole pack, in cents. */
  priceCents: number;
  /** Short name shown on the pricing card. */
  name: string;
  /** One-line description shown under the name. */
  blurb: string;
  /** Optional ribbon text. */
  badge?: string;
  /** Visually emphasise this pack (the "most popular" one). */
  highlight?: boolean;
}

export const CURRENCY = "usd";

export const PACKS: readonly Pack[] = [
  {
    id: "pack-20",
    quantity: 20,
    priceCents: 100_00,
    name: "Starter",
    blurb: "Pop-ups, small teams and first runs.",
  },
  {
    id: "pack-50",
    quantity: 50,
    priceCents: 200_00,
    name: "Team",
    blurb: "Taprooms, gyms and company events.",
    badge: "Most popular",
    highlight: true,
  },
  {
    id: "pack-100",
    quantity: 100,
    priceCents: 275_00,
    name: "Bulk",
    blurb: "Trade shows, festivals and gifting.",
    badge: "Best value",
  },
] as const;

/** The pack every other pack's savings are measured against. */
export const BASELINE_PACK_ID: PackId = "pack-20";

/** The pack pre-selected in the customizer. */
export const DEFAULT_PACK_ID: PackId = "pack-50";

export const SHIPPING = {
  /** Flat shipping charge per order, in cents. */
  flatRateCents: 12_00,
  /** Shown on Stripe Checkout and in the order summary. */
  label: "Flat-rate shipping",
  /** Delivery estimate shown on Stripe Checkout (business days after shipping). */
  deliveryEstimateDays: { min: 3, max: 5 },
  /** Countries Stripe Checkout will accept a shipping address for (ISO 3166-1 alpha-2). */
  allowedCountries: ["US"] as const,
};

/** Production turnaround after the proof is approved, in business days. */
export const TURNAROUND_DAYS = { min: 5, max: 7 };

// ---------------------------------------------------------------------------
// Derived helpers — no need to edit below this line.
// ---------------------------------------------------------------------------

export function getPack(id: string): Pack | undefined {
  return PACKS.find((p) => p.id === id);
}

export function isPackId(id: string): id is PackId {
  return PACKS.some((p) => p.id === id);
}

/** Per-lid price in cents (may be fractional, e.g. 275 for $2.75). */
export function perLidCents(pack: Pack): number {
  return pack.priceCents / pack.quantity;
}

/**
 * What the customer saves compared with buying the same number of lids at the
 * baseline (20-pack) per-lid price.
 */
export function savingsVsBaseline(pack: Pack): { cents: number; percent: number } {
  const baseline = getPack(BASELINE_PACK_ID)!;
  const atBaseline = perLidCents(baseline) * pack.quantity;
  const cents = Math.max(0, Math.round(atBaseline - pack.priceCents));
  const percent = atBaseline > 0 ? Math.round((cents / atBaseline) * 100) : 0;
  return { cents, percent };
}

export interface OrderTotals {
  pack: Pack;
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
}

/** Compute an order total. This is what the server charges. */
export function computeTotals(packId: string): OrderTotals | null {
  const pack = getPack(packId);
  if (!pack) return null;
  const subtotalCents = pack.priceCents;
  const shippingCents = SHIPPING.flatRateCents;
  return { pack, subtotalCents, shippingCents, totalCents: subtotalCents + shippingCents };
}
