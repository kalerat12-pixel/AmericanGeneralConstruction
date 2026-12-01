import type { Metadata } from "next";
import { Container } from "@/components/ui/layout";
import { ContactForm } from "@/components/site/contact-form";
import { SITE } from "@/config/site";
import { IconMail } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about custom can lids, large orders or an existing order? Get in touch with the Lidmark team.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <Container className="grid gap-12 py-14 sm:py-20 lg:grid-cols-[1fr_1.4fr]">
      <div>
        <h1 className="text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">Let&apos;s talk lids.</h1>
        <p className="mt-4 text-lg text-muted">Quotes for 100+ lids, multiple designs, rush deadlines or questions about an order — we reply within one business day.</p>
        <ul className="mt-10 space-y-4 text-[15px]">
          <li className="flex items-center gap-3"><IconMail className="text-accent" /><a href={`mailto:${SITE.supportEmail}`} className="font-medium underline-offset-4 hover:underline">{SITE.supportEmail}</a></li>
          <li className="text-muted">Mon–Fri, 9am–5pm (placeholder hours)</li>
        </ul>
      </div>
      <ContactForm />
    </Container>
  );
}
