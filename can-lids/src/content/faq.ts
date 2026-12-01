import { TURNAROUND_DAYS, SHIPPING } from "@/config/pricing";

export interface FaqItem {
  q: string;
  a: string;
  category: "Ordering" | "Fit & compatibility" | "Production & shipping" | "Care & materials";
}

export const FAQ: FaqItem[] = [
  {
    category: "Fit & compatibility",
    q: "Which cans do the lids fit?",
    a: "Our lids clip onto the standard \"202\" can end used on most 12 oz and 16 oz aluminum cans — regular soda and beer cans, plus 16 oz energy-drink cans such as tall Monster and Red Bull cans. They do not fit sleek/slim cans (e.g. 12 oz slim seltzer cans), cans with larger ends, or bottles.",
  },
  {
    category: "Fit & compatibility",
    q: "How does the lid stay on?",
    a: "The lid sits over the drink opening and a curved hook underneath drops into the groove just inside the can's rim, so it clips on securely. Lift the thumb tab to pop it off. The keyring hole lets people clip it to their keys between drinks. It keeps out dust, bugs and splashes — it's a cover, not a pressure seal, so don't shake or tip a lidded can.",
  },
  {
    category: "Ordering",
    q: "What logo file should I upload?",
    a: "PNG, JPG or SVG up to 10 MB. Vector (SVG) or a high-resolution PNG with a transparent background gives the crispest result. The print area is about 33 × 12 mm, so wide, landscape-shaped logos work best. Your logo is engraved in a single depth, so it works best as a solid shape — fine details (under ~0.4 mm) and tiny text may be simplified.",
  },
  {
    category: "Ordering",
    q: "Can I see my design before it's printed?",
    a: "Yes — always. After you order, we prepare a digital proof and email it to you. Nothing is printed until you approve it, and revisions are free until you're happy.",
  },
  {
    category: "Ordering",
    q: "Can I order a single lid? How do volume discounts work?",
    a: "Yes — order any quantity from 1 lid. Lids are $5 each, and the whole order gets cheaper as it grows: 10% off from 10 lids ($4.50 each), 20% off from 50 ($4.00) and 40% off from 100 ($3.00). Each order is one design and one color combination; for several designs or more than 1,000 lids, contact us for a quote.",
  },
  {
    category: "Ordering",
    q: "Is my logo safe with you?",
    a: "Your artwork is only used to produce your order and is stored privately. When you order, you confirm that you own the logo or have permission to use it — we can't print trademarks you don't have rights to.",
  },
  {
    category: "Production & shipping",
    q: "How long does it take?",
    a: `You'll get your proof within 1 business day. After you approve it, production takes ${TURNAROUND_DAYS.min}–${TURNAROUND_DAYS.max} business days, and shipping takes ${SHIPPING.deliveryEstimateDays.min}–${SHIPPING.deliveryEstimateDays.max} business days. Need a rush for an event? Tell us your date in the order notes.`,
  },
  {
    category: "Production & shipping",
    q: "How much is shipping?",
    a: "Shipping is free when your lids total $50 or more (after volume discounts). Below that it's a flat $12 per order within the United States, shown before you pay. You'll receive a tracking number by email as soon as your lids ship.",
  },
  {
    category: "Production & shipping",
    q: "Can I cancel or get a refund?",
    a: "You can cancel for a full refund any time before you approve your proof. Because every order is custom-made, orders can't be refunded once the proof is approved — but if anything arrives defective or doesn't match your approved proof, we'll reprint it free.",
  },
  {
    category: "Care & materials",
    q: "What are the lids made of?",
    a: "PETG — a tough, food-contact-grade-capable plastic that's more heat- and impact-resistant than standard PLA. Each lid is printed in one color, and your logo is engraved about 0.6 mm deep into the top as part of the print — so it can't peel, scratch off or fade.",
  },
  {
    category: "Care & materials",
    q: "Are the lids dishwasher-safe?",
    a: "No. Hand-wash only in warm (not hot) soapy water and let them air-dry. Dishwasher heat can warp the lids. They're reusable for as long as you look after them.",
  },
  {
    category: "Care & materials",
    q: "Which colors can I choose?",
    a: "Each lid is printed in one filament with your logo engraved into the top. Choose a solid color (Onyx Black, Arctic White, Graphite Gray, Signal Red, Cobalt Blue or Sunburst Yellow) or a color-shift filament (Ember red + black, Nebula blue + purple, Aurora gold + green). Color-shift filaments blend as they print, so every lid comes out a little different. Printed colors can also vary slightly from your screen and between filament batches; your proof shows the closest match.",
  },
];

export const FAQ_CATEGORIES = ["Ordering", "Fit & compatibility", "Production & shipping", "Care & materials"] as const;
