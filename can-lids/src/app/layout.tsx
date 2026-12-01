import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "./globals.css";
import { SITE } from "@/config/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} — Custom logo lids for 12 & 16 oz cans`,
    template: `%s · ${SITE.name}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: {
    type: "website",
    siteName: SITE.name,
    title: `${SITE.name} — Your logo on every can`,
    description: SITE.description,
    url: "/",
    images: [{ url: "/images/og.png", width: 1200, height: 630, alt: `${SITE.name} custom logo can lids` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} — Your logo on every can`,
    description: SITE.description,
    images: ["/images/og.png"],
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#FAFAF7",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh">
        {children}
      </body>
    </html>
  );
}
