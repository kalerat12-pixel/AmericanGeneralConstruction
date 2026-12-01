import type { Metadata } from "next";
import { LegalPage } from "@/components/site/legal-page";
import { SITE } from "@/config/site";

export const metadata: Metadata = { title: "Privacy policy", description: "How Lidmark collects, uses and protects your information.", alternates: { canonical: "/privacy" } };

export default function Page() {
  return (
    <LegalPage title="Privacy policy" updated="December 1, 2026">
      <h2>What we collect</h2>
      <ul>
        <li><strong>Order details:</strong> business name, contact name, email, phone (optional), order notes and shipping address.</li>
        <li><strong>Your logo file</strong> and the design settings you choose.</li>
        <li><strong>Payment:</strong> handled by Stripe. We receive confirmation of payment, not your card number.</li>
        <li><strong>Messages</strong> you send through our contact form.</li>
      </ul>
      <h2>How we use it</h2>
      <p>Only to produce and ship your order, send your proof and order updates, answer your questions, and meet legal and tax obligations. We don&apos;t sell your information.</p>
      <h2>Who we share it with</h2>
      <p>Service providers that help us run the store: Stripe (payments), our email provider (order emails), our hosting and file-storage providers, and shipping carriers.</p>
      <h2>How long we keep it</h2>
      <p>Order records are kept as required for accounting. Logo files are kept for 24 months so you can reorder easily, then deleted. Ask us to delete them sooner at any time.</p>
      <h2>Your choices</h2>
      <p>You can request a copy, correction or deletion of your personal information by emailing <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a>.</p>
      <h2>Cookies</h2>
      <p>We use only essential cookies (for example, to keep the admin area signed in). We don&apos;t use advertising cookies.</p>
    </LegalPage>
  );
}
