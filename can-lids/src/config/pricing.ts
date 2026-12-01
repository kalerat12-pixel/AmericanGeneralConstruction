/**
 * PRICING — the single source of truth for what things cost.
 *
 * Customers order any quantity. Every lid costs BASE_PRICE_CENTS, minus a
 * volume discount based on the TOTAL quantity in the order (the whole order
 * gets the tier's price, e.g. 60 lids are all $8.00).
 *
 * Everything (pricing section, customizer, server-side checkout total, Stripe
 * line items and emails) reads from this file. All amounts are in cents.
 * The server never trusts a price from the browser.
 */

export const CURRENCY = "usd";

/** Price of a single lid with no discount, in cents. */
export const BASE_PRICE_CENTS = 5_00;

/** Smallest and largest quantity that can be ordered online. Above the max, customers are asked to get a quote. */
export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 1000;

export interface Tier {
  /** Stable id, stored on orders (e.g. "tier-50"). */
  id: string;
  /** Lowest quantity this tier applies to (inclusive). */
  minQty: number;
  /** Discount off BASE_PRICE_CENTS, as a whole percentage. */
  discountPercent: number;
  /** Short label shown in the pricing section. */
  name: string;
  /** One-line description. */
  blurb: string;
  /** Optional ribbon text. */
  badge?: string;
  /** Visually emphasise this tier. */
  highlight?: boolean;
}

/** Volume discounts — keep sorted by minQty, first tier must start at MIN_QUANTITY. */
export const TIERS: readonly Tier[] = [
  { id: "tier-1", minQty: 1, discountPercent: 0, name: "Single", blurb: "Samples, gifts and small runs." },
  { id: "tier-10", minQty: 10, discountPercent: 10, name: "Team", blurb: "Small teams, parties and pop-ups." },
  { id: "tier-50", minQty: 50, discountPercent: 20, name: "Business", blurb: "Taprooms, gyms and company events.", badge: "Most popular", highlight: true },
  { id: "tier-100", minQty: 100, discountPercent: 40, name: "Bulk", blurb: "Trade shows, festivals and gifting.", badge: "Best value" },
] as const;

/** Quantity pre-selected in the customizer. */
export const DEFAULT_QUANTITY = 50;

/** Quick-pick quantities shown in the customizer. */
export const QUICK_QUANTITIES = [1, 10, 25, 50, 100, 250] as const;

export const SHIPPING = {
  /** Flat shipping charge per order, in cents. */
  flatRateCents: 12_00,
  /** Shipping is free when the lids subtotal (after discounts) is at least this, in cents. Set to null to turn off. */
  freeShippingMinCents: 50_00 as number | null,
  /** Shown on Stripe Checkout and in the order summary. */
  label: "Flat-rate shipping",
  freeLabel: "Free shipping",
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

export function isValidQuantity(q: number): boolean {
  return Number.isInteger(q) && q >= MIN_QUANTITY && q <= MAX_QUANTITY;
}

export function tierFor(quantity: number): Tier {
  let tier = TIERS[0];
  for (const t of TIERS) if (quantity >= t.minQty) tier = t;
  return tier;
}

export function getTier(id: string): Tier | undefined {
  return TIERS.find((t) => t.id === id);
}

/** Upper bound of a tier's range (inclusive), or null for the last tier. */
export function tierMaxQty(tier: Tier): number | null {
  const i = TIERS.findIndex((t) => t.id === tier.id);
  return i >= 0 && i < TIERS.length - 1 ? TIERS[i + 1].minQty - 1 : null;
}

/** Per-lid price in cents for a tier (rounded to the cent). */
export function tierUnitCents(tier: Tier): number {
  return Math.round((BASE_PRICE_CENTS * (100 - tier.discountPercent)) / 100);
}

export function unitPriceCents(quantity: number): number {
  return tierUnitCents(tierFor(quantity));
}

/** The next tier up and how many more lids it takes to reach it. */
export function nextTier(quantity: number): { tier: Tier; addQty: number } | null {
  const t = TIERS.find((x) => x.minQty > quantity);
  return t ? { tier: t, addQty: t.minQty - quantity } : null;
}

export interface OrderTotals {
  quantity: number;
  tier: Tier;
  unitCents: number;
  subtotalCents: number;
  /** Saved compared with paying the base price for every lid. */
  savingsCents: number;
  shippingCents: number;
  totalCents: number;
}

/** Compute an order total. This is what the server charges. */
export function computeTotals(quantity: number): OrderTotals | null {
  if (!isValidQuantity(quantity)) return null;
  const tier = tierFor(quantity);
  const unitCents = tierUnitCents(tier);
  const subtotalCents = unitCents * quantity;
  const shippingCents = shippingForSubtotal(subtotalCents);
  return {
    quantity,
    tier,
    unitCents,
    subtotalCents,
    savingsCents: BASE_PRICE_CENTS * quantity - subtotalCents,
    shippingCents,
    totalCents: subtotalCents + shippingCents,
  };
}

export function shippingForSubtotal(subtotalCents: number): number {
  const min = SHIPPING.freeShippingMinCents;
  return min !== null && subtotalCents >= min ? 0 : SHIPPING.flatRateCents;
}

/** How much more (in cents) the lids subtotal needs for free shipping, or 0 if it already qualifies / no offer. */
export function amountToFreeShipping(subtotalCents: number): number {
  const min = SHIPPING.freeShippingMinCents;
  return min === null ? 0 : Math.max(0, min - subtotalCents);
}

/** "1–9", "10–49", "100+" */
export function tierRangeLabel(tier: Tier): string {
  const max = tierMaxQty(tier);
  return max === null ? `${tier.minQty}+` : tier.minQty === max ? `${max}` : `${tier.minQty}–${max}`;
}
