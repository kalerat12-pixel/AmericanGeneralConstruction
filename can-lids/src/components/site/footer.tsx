import Link from "next/link";
import { SITE } from "@/config/site";
import { Container } from "@/components/ui/layout";
import { Logo } from "./logo";
import { TrustBadges } from "./trust";

const groups = [
  {
    title: "Product",
    links: [
      { href: "/design", label: "Design your lids" },
      { href: "/#pricing", label: "Pricing" },
      { href: "/#gallery", label: "Gallery" },
      { href: "/#how-it-works", label: "How it works" },
    ],
  },
  {
    title: "Help",
    links: [
      { href: "/faq", label: "FAQ" },
      { href: "/shipping-returns", label: "Shipping & returns" },
      { href: "/contact", label: "Contact us" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/terms", label: "Terms of service" },
      { href: "/privacy", label: "Privacy policy" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-line bg-sand-2">
      <Container className="py-12">
        <TrustBadges />
      </Container>
      <div className="border-t border-line">
        <Container className="grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="max-w-xs">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Custom-branded, 3D-printed lids for standard 12 oz and 16 oz cans. Designed for breweries, events, gyms and
              brands that sweat the details.
            </p>
            <p className="mt-4 text-sm">
              <a href={`mailto:${SITE.supportEmail}`} className="font-medium underline-offset-4 hover:underline">
                {SITE.supportEmail}
              </a>
            </p>
          </div>
          {groups.map((g) => (
            <nav key={g.title} aria-label={g.title}>
              <h2 className="text-[13px] font-semibold tracking-[0.06em] text-muted uppercase">{g.title}</h2>
              <ul className="mt-4 space-y-2.5">
                {g.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-ink-2 transition-colors hover:text-ink hover:underline underline-offset-4">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </Container>
      </div>
      <div className="border-t border-line">
        <Container className="flex flex-col gap-2 py-6 text-[13px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {SITE.legalName}. All rights reserved.</p>
          <p>Sample brands shown are fictional. All trademarks belong to their owners.</p>
        </Container>
      </div>
    </footer>
  );
}
