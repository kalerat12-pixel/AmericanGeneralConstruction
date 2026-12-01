import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal-page";
import { SHIPPING, TURNAROUND_DAYS } from "@/config/pricing";
import { money } from "@/lib/format";
import { SITE } from "@/config/site";

export const metadata: Metadata = { title: "Shipping & returns", description: "Free US shipping on orders over $50, production times, and our policy for custom orders.", alternates: { canonical: "/shipping-returns" } };

export default function Page() {
  return (
    <LegalPage title="Shipping & returns" updated="December 1, 2026">
      <h2>Production time</h2>
      <p>We email a digital proof within 1 business day of your order. After you approve it, production takes {TURNAROUND_DAYS.min}–{TURNAROUND_DAYS.max} business days.</p>
      <h2>Shipping</h2>
      <ul>
        <li>{SHIPPING.freeShippingMinCents !== null ? <><strong>Free shipping</strong> when your lids total {money(SHIPPING.freeShippingMinCents)} or more; otherwise a flat {money(SHIPPING.flatRateCents)} per order.</> : <>Flat-rate shipping of {money(SHIPPING.flatRateCents)} per order.</>} We ship to addresses in the United States.</li>
        <li>Delivery usually takes {SHIPPING.deliveryEstimateDays.min}–{SHIPPING.deliveryEstimateDays.max} business days after shipping.</li>
        <li>You&apos;ll receive a tracking number by email when your order ships.</li>
      </ul>
      <h2>Cancellations & refunds</h2>
      <p>Every order is made to order with your logo, so:</p>
      <ul>
        <li><strong>Before you approve your proof</strong>, you can cancel for a full refund.</li>
        <li><strong>Once your proof is approved, custom orders are non-refundable</strong> and can&apos;t be cancelled.</li>
      </ul>
      <h2>Our guarantee</h2>
      <p>If your lids arrive damaged, defective, or don&apos;t match the proof you approved, email us within 14 days of delivery with photos and we&apos;ll reprint them free of charge.</p>
      <h2>Lost or delayed packages</h2>
      <p>If tracking hasn&apos;t updated for 5 business days, contact us at <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a> and we&apos;ll open a claim with the carrier.</p>
    </LegalPage>
  );
}
