import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Container, Eyebrow, SectionHeader } from "@/components/ui/layout";
import {
  IconArrowRight, IconBeer, IconBooth, IconDrop, IconDumbbell, IconGift, IconLayers, IconProof,
  IconRuler, IconStar, IconTicket, IconTruck, IconUpload, IconCheck,
} from "@/components/ui/icons";
import { HeroVisual } from "@/components/home/hero-visual";
import { PricingCards } from "@/components/home/pricing-cards";
import { FaqList } from "@/components/home/faq-list";
import { TrustBadges } from "@/components/site/trust";
import { FAQ } from "@/content/faq";
import { GALLERY, TESTIMONIALS } from "@/content/marketing";
import { BASE_PRICE_CENTS, TIERS, tierUnitCents, TURNAROUND_DAYS } from "@/config/pricing";
import { money } from "@/lib/format";
import { SITE } from "@/config/site";

const lowestPerLid = Math.min(...TIERS.map(tierUnitCents));

const steps = [
  { icon: IconUpload, title: "Upload your logo", text: "Drop in a PNG, JPG or SVG, pick your lid and logo colors, and see it live in 2D and 3D." },
  { icon: IconProof, title: "Approve your proof", text: "Within 1 business day we email a digital proof. Nothing prints until you click approve." },
  { icon: IconTruck, title: "We print & ship", text: `Your lids are printed in ${TURNAROUND_DAYS.min}–${TURNAROUND_DAYS.max} business days and shipped with tracking.` },
];

const useCases = [
  { icon: IconBeer, title: "Breweries & taprooms", text: "Crowlers and to-go cans that carry your brand home." },
  { icon: IconTicket, title: "Events & weddings", text: "Keep drinks bug-free and guests' cans easy to spot." },
  { icon: IconDumbbell, title: "Gyms & studios", text: "Pre-workout cans on the floor, covered and branded." },
  { icon: IconGift, title: "Corporate gifts", text: "A small, useful keepsake people actually keep." },
  { icon: IconBooth, title: "Trade shows", text: "Hand-outs that clip onto every can at your booth." },
];

const specs = [
  { icon: IconRuler, title: "Fits 12 & 16 oz cans", text: "Clips onto the standard 202 can end — soda, beer and tall energy-drink cans." },
  { icon: IconLayers, title: "Two-color inlay", text: "Your logo is inlaid 0.6 mm deep in a second color, with matching edge trim and thumb tab." },
  { icon: IconCheck, title: "Tough PETG", text: "Impact- and heat-resistant, reusable, and doesn't peel or fade like a sticker." },
  { icon: IconDrop, title: "Hand-wash care", text: "Rinse in warm soapy water. Not dishwasher-safe." },
];

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "Custom logo can lids",
    description: SITE.description,
    image: `${SITE.url}/images/lid-closeup.webp`,
    brand: { "@type": "Brand", name: SITE.name },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "USD",
      lowPrice: (lowestPerLid / 100).toFixed(2),
      highPrice: (BASE_PRICE_CENTS / 100).toFixed(2),
      offerCount: TIERS.length,
      availability: "https://schema.org/InStock",
      url: `${SITE.url}/design`,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* HERO */}
      <section className="relative overflow-hidden">
        <Container className="grid items-center gap-12 pt-10 pb-16 sm:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-20 lg:pb-24">
          <div className="animate-fade-up">
            <Eyebrow>Custom 3D-printed can lids</Eyebrow>
            <h1 className="mt-5 text-[2.9rem] leading-[1.02] font-semibold tracking-[-0.045em] sm:text-6xl lg:text-[4.6rem]">
              Your logo on <span className="relative whitespace-nowrap">every can<span aria-hidden className="text-accent">.</span></span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
              Clip-on lids that cover the drink opening on standard 12 oz and 16 oz cans — printed with your logo in two
              colors. Order one or a thousand, proofed before printing — from {money(lowestPerLid)} per lid in bulk.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/design" size="lg">
                Design yours <IconArrowRight width={18} height={18} />
              </ButtonLink>
              <ButtonLink href="/#pricing" size="lg" variant="secondary">
                See pricing
              </ButtonLink>
            </div>
            <ul className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6 text-sm">
              <li><span className="block text-xl font-semibold tracking-tight">From 1</span><span className="text-muted">no minimum</span></li>
              <li><span className="block text-xl font-semibold tracking-tight">24 h</span><span className="text-muted">to your proof</span></li>
              <li><span className="block text-xl font-semibold tracking-tight">USA</span><span className="text-muted">printed in-house</span></li>
            </ul>
          </div>
          <div>
            <HeroVisual />
          </div>
        </Container>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" aria-labelledby="how-title" className="border-t border-line bg-white py-20 sm:py-28">
        <Container>
          <SectionHeader id="how-title" eyebrow="How it works" title="Three steps. Zero guesswork." lede="Upload once, approve a proof, and your branded lids show up ready to use." />
          <ol className="mt-14 grid gap-5 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="reveal relative rounded-3xl bg-sand-2 p-7 ring-1 ring-line sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white ring-1 ring-line"><Icon width={22} height={22} /></span>
                  <span className="text-5xl font-semibold tracking-tighter text-line-strong" aria-hidden>0{i + 1}</span>
                </div>
                <h3 className="mt-8 text-xl font-semibold"><span className="sr-only">Step {i + 1}: </span>{title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* PRODUCT */}
      <section aria-labelledby="product-title" className="py-20 sm:py-28">
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="reveal relative aspect-square overflow-hidden rounded-[2rem] bg-sand">
            <Image src="/images/lid-closeup.webp" alt="Close-up of a black lid clipped onto a can, with a red sample brewery logo, red edge trim and red thumb tab" fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover" />
          </div>
          <div>
            <SectionHeader id="product-title" eyebrow="The lid" title="Small part. Big brand moment." lede={`A ${SITE.logoArea.widthMm} × ${SITE.logoArea.heightMm} mm logo strip, right where every sip starts. It clips over the opening, keeps drinks covered, and has a keyring hole so people take it with them.`} />
            <dl className="mt-10 grid gap-6 sm:grid-cols-2">
              {specs.map(({ icon: Icon, title, text }) => (
                <div key={title} className="reveal">
                  <dt className="flex items-center gap-2.5 font-semibold"><Icon width={20} height={20} className="text-accent" />{title}</dt>
                  <dd className="mt-1.5 text-[15px] leading-relaxed text-muted">{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Container>
      </section>

      {/* USE CASES */}
      <section aria-labelledby="uses-title" className="bg-ink py-20 text-white sm:py-28">
        <Container>
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.08em] text-white/60 uppercase"><span className="h-1.5 w-1.5 rounded-full bg-accent" />Made for</p>
            <h2 id="uses-title" className="mt-3 text-3xl leading-[1.08] font-semibold sm:text-[2.75rem]">Wherever cans get opened, your logo shows up.</h2>
          </div>
          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {useCases.map(({ icon: Icon, title, text }) => (
              <li key={title} className="reveal rounded-3xl bg-white/[0.06] p-6 ring-1 ring-white/10 transition-colors hover:bg-white/[0.09]">
                <Icon width={26} height={26} className="text-accent" />
                <h3 className="mt-6 font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/65">{text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* PRICING */}
      <section id="pricing" aria-labelledby="pricing-title" className="py-20 sm:py-28">
        <Container>
          <SectionHeader id="pricing-title" align="center" eyebrow="Pricing" title="Order one. Save on more." lede={`Every lid is ${money(BASE_PRICE_CENTS)}, and the whole order gets cheaper as it grows. Proof, revisions and setup are always included.`} />
          <div className="mt-16">
            <PricingCards />
          </div>
        </Container>
      </section>

      {/* GALLERY */}
      <section id="gallery" aria-labelledby="gallery-title" className="border-t border-line bg-white py-20 sm:py-28">
        <Container>
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <SectionHeader id="gallery-title" eyebrow="Gallery" title="Six colors. Endless combos." lede="Sample brands shown — your logo goes here." />
            <ButtonLink href="/design" variant="secondary">Try your logo <IconArrowRight width={16} height={16} /></ButtonLink>
          </div>
          <ul className="mt-12 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
            {GALLERY.map((g) => (
              <li key={g.src} className="reveal group">
                <figure>
                  <div className="relative aspect-square overflow-hidden rounded-2xl bg-sand sm:rounded-3xl">
                    <Image src={g.src} alt={g.alt} fill sizes="(min-width: 1024px) 380px, 50vw" className="object-cover transition-transform duration-700 ease-[var(--ease-out-quint)] group-hover:scale-[1.04]" />
                  </div>
                  <figcaption className="mt-3 text-sm text-muted">{g.caption}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* TESTIMONIALS */}
      <section aria-labelledby="reviews-title" className="py-20 sm:py-28">
        <Container>
          <SectionHeader id="reviews-title" eyebrow="Reviews" title="Teams that put a lid on it." />
          <ul className="mt-12 grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <li key={i} className="reveal flex flex-col rounded-3xl bg-white p-7 ring-1 ring-line shadow-card">
                <div className="flex gap-0.5 text-accent" role="img" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }).map((_, k) => <IconStar key={k} width={16} height={16} />)}
                </div>
                <blockquote className="mt-5 flex-1 text-[17px] leading-relaxed">&ldquo;{t.quote}&rdquo;</blockquote>
                <div className="mt-6 flex items-center gap-3 border-t border-line pt-5">
                  <span aria-hidden className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-sand text-sm font-semibold">{t.initials}</span>
                  <span className="text-sm"><span className="block font-semibold">{t.name}</span><span className="text-muted">{t.role}</span></span>
                </div>
              </li>
            ))}
          </ul>
          <TrustBadges className="mt-16 rounded-3xl bg-sand-2 p-6 ring-1 ring-line sm:p-8" />
        </Container>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-title" className="border-t border-line bg-white py-20 sm:py-28">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <SectionHeader id="faq-title" eyebrow="FAQ" title="Questions, answered." lede={<>Fit, files, timing and care. <Link href="/faq" className="font-medium text-ink underline underline-offset-4">See all FAQs</Link>.</>} />
          </div>
          <FaqList items={FAQ.slice(0, 6)} />
        </Container>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-24">
        <Container>
          <div className="relative overflow-hidden rounded-[2rem] bg-ink px-7 py-14 text-white sm:px-14 sm:py-20">
            <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-accent/30 blur-3xl" />
            <h2 className="max-w-2xl text-3xl leading-[1.08] font-semibold sm:text-5xl">Put your logo on every can.</h2>
            <p className="mt-4 max-w-xl text-lg text-white/70">Upload your logo, see it in 3D, and approve a free proof before anything prints.</p>
            <ButtonLink href="/design" size="lg" variant="accent" className="mt-9">Design yours <IconArrowRight width={18} height={18} /></ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
