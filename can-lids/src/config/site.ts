/**
 * Brand and business details — used across the site, emails and metadata.
 * Items marked "placeholder" still need your real details.
 */
export const SITE = {
  name: "Lidmark",
  legalName: "Lidmark Co. (placeholder legal name)",
  tagline: "Your logo on every can.",
  description:
    "Custom-branded, 3D-printed clip-on lids that cover the drink opening on standard 12 oz and 16 oz cans. Upload your logo, approve a free digital proof, and we print and ship in bulk.",
  /** Public URL, used for canonical links, sitemaps and links inside emails. */
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.NEXT_PUBLIC_VERCEL_BRANCH_URL ? `https://${process.env.NEXT_PUBLIC_VERCEL_BRANCH_URL}` : "") ||
    "http://localhost:3000"
  ).replace(/\/$/, ""),
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "hello@example.com",
  /** Placeholder — replace with your business phone or remove. */
  phone: "(555) 010-0199",
  /** Placeholder location for "Made in USA" messaging. */
  madeIn: "Made in the USA",
  logoArea: { widthMm: 33, heightMm: 12 },
  maxLogoBytes: 10 * 1024 * 1024,
} as const;

export const NAV_LINKS = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#gallery", label: "Gallery" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
] as const;
