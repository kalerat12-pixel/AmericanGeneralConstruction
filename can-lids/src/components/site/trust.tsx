import { IconFlag, IconLock, IconProof, IconShield } from "@/components/ui/icons";
import { SITE } from "@/config/site";

export const TRUST_ITEMS = [
  { icon: IconLock, title: "Secure checkout", text: "Encrypted payments via Stripe" },
  { icon: IconProof, title: "Proof before print", text: "Nothing printed until you approve" },
  { icon: IconShield, title: "Satisfaction guarantee", text: "We reprint any defective lids" },
  { icon: IconFlag, title: SITE.madeIn, text: "Printed in our own workshop" },
];

export function TrustBadges({ compact = false, className = "" }: { compact?: boolean; className?: string }) {
  return (
    <ul className={`grid gap-3 ${compact ? "grid-cols-2" : "grid-cols-2 lg:grid-cols-4"} ${className}`}>
      {TRUST_ITEMS.map(({ icon: Icon, title, text }) => (
        <li key={title} className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex h-9 w-9 flex-none items-center justify-center rounded-full bg-white text-ink ring-1 ring-line">
            <Icon width={18} height={18} />
          </span>
          <span>
            <span className="block text-sm font-semibold">{title}</span>
            {!compact && <span className="block text-[13px] text-muted">{text}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}
