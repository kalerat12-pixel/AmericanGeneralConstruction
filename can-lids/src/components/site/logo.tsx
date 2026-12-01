import Link from "next/link";
import { SITE } from "@/config/site";

/** Wordmark: a lid seen from above + the brand name. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`group inline-flex items-center gap-2.5 ${className}`} aria-label={`${SITE.name} — home`}>
      <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden>
        <circle cx="14" cy="14" r="13" fill="#0E0F11" />
        <circle cx="14" cy="14" r="10" fill="none" stroke="#3a3d44" strokeWidth="1.2" />
        <rect x="7.5" y="11.5" width="13" height="5" rx="1.2" fill="#D6361C" className="transition-transform duration-300 group-hover:scale-x-110 origin-center" />
      </svg>
      <span className="text-[19px] font-bold tracking-[-0.03em]">{SITE.name}</span>
    </Link>
  );
}
