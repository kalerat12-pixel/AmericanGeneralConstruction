import type { Metadata } from "next";
import { Container } from "@/components/ui/layout";
import { ButtonLink } from "@/components/ui/button";
import { FaqList } from "@/components/home/faq-list";
import { FAQ, FAQ_CATEGORIES } from "@/content/faq";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Turnaround time, can compatibility, logo files, care instructions and refunds for Lidmark custom can lids.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <Container className="max-w-3xl py-14 sm:py-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <h1 className="text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">Frequently asked questions</h1>
      <p className="mt-4 text-lg text-muted">Everything about fit, files, timing and care. Still stuck? We reply within one business day.</p>
      <nav aria-label="FAQ sections" className="mt-8 flex flex-wrap gap-2">
        {FAQ_CATEGORIES.map((c) => (
          <a key={c} href={`#${slug(c)}`} className="rounded-full bg-white px-4 py-2 text-sm font-medium ring-1 ring-line hover:ring-ink">{c}</a>
        ))}
      </nav>
      {FAQ_CATEGORIES.map((c) => (
        <section key={c} aria-labelledby={slug(c)} className="mt-14">
          <h2 id={slug(c)} className="mb-2 text-xl font-semibold">{c}</h2>
          <FaqList items={FAQ.filter((f) => f.category === c)} />
        </section>
      ))}
      <div className="mt-16 flex flex-col items-start gap-4 rounded-3xl bg-sand-2 p-7 ring-1 ring-line sm:flex-row sm:items-center sm:justify-between">
        <p className="font-medium">Have a question we didn&apos;t cover?</p>
        <ButtonLink href="/contact">Contact us</ButtonLink>
      </div>
    </Container>
  );
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, "-");
