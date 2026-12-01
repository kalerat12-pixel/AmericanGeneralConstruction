import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal-page";
import { SITE } from "@/config/site";

export const metadata: Metadata = { title: "Terms of service", description: "Terms for ordering custom can lids from Lidmark.", alternates: { canonical: "/terms" } };

export default function Page() {
  return (
    <LegalPage title="Terms of service" updated="December 1, 2026">
      <p>These terms apply to orders placed with {SITE.legalName} (&ldquo;{SITE.name}&rdquo;, &ldquo;we&rdquo;). By placing an order you agree to them.</p>
      <h2>1. Orders and proofs</h2>
      <p>After payment we send a digital proof. Production starts only after you approve it. You are responsible for checking spelling, artwork, colors and placement on the proof. On-screen colors are approximate.</p>
      <h2>2. Your artwork</h2>
      <p>You confirm that you own, or have permission to use, every logo, trademark and image you upload, and that printing it does not infringe anyone&apos;s rights. You agree to indemnify us against claims arising from artwork you supply. We may refuse any order at our discretion and will refund it in full.</p>
      <p>You keep all rights to your artwork. You grant us a limited licence to reproduce it solely to produce your order and, only with your written permission, to show it in our gallery.</p>
      <h2>3. Pricing and payment</h2>
      <p>Prices are in US dollars and shown at checkout, including any shipping charge. Payment is processed securely by Stripe; we never see or store your full card number.</p>
      <h2>4. Cancellations and refunds</h2>
      <p>See <a href="/shipping-returns">Shipping &amp; returns</a>. In short: full refund before proof approval; custom orders are non-refundable once the proof is approved, except for defects.</p>
      <h2>5. Product use</h2>
      <p>Lids are dust and splash covers, not pressure seals. Do not shake or invert lidded cans. Hand-wash only; not dishwasher- or microwave-safe. Keep small parts away from young children.</p>
      <h2>6. Liability</h2>
      <p>To the extent permitted by law, our total liability for any order is limited to the amount you paid for it.</p>
      <h2>7. Contact</h2>
      <p>Questions? Email <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a>.</p>
    </LegalPage>
  );
}
