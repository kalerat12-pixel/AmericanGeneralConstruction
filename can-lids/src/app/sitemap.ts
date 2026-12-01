import type { MetadataRoute } from "next";
import { SITE } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: [string, number][] = [
    ["/", 1], ["/design", 0.9], ["/faq", 0.7], ["/contact", 0.5],
    ["/shipping-returns", 0.4], ["/terms", 0.2], ["/privacy", 0.2],
  ];
  return pages.map(([path, priority]) => ({ url: `${SITE.url}${path}`, lastModified: new Date("2026-12-01"), priority }));
}
