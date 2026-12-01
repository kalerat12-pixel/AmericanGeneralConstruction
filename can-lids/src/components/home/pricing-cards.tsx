import { BASE_PRICE_CENTS, MAX_QUANTITY, SHIPPING, TIERS, tierRangeLabel, tierUnitCents } from "@/config/pricing";
import { money } from "@/lib/format";
import { ButtonLink } from "@/components/ui/button";
import { IconCheck } from "@/components/ui/icons";

const included = [
  "Your logo inlaid in a second color",
  "Free digital proof & revisions",
  "Fits 12 oz and 16 oz cans",
];

export function PricingCards() {
  return (
    <div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:items-stretch">
        {TIERS.map((tier) => {
          const hi = tier.highlight;
          const unit = tierUnitCents(tier);
          return (
            <article
              key={tier.id}
              className={`reveal relative flex flex-col rounded-3xl p-7 ${
                hi ? "bg-ink text-white shadow-lift lg:-my-3 lg:py-10" : "bg-white ring-1 ring-line shadow-card"
              }`}
              aria-labelledby={`${tier.id}-title`}
            >
              {tier.badge && (
                <span className={`absolute -top-3 left-7 rounded-full px-3 py-1 text-xs font-semibold ${hi ? "bg-accent text-white" : "bg-ink text-white"}`}>
                  {tier.badge}
                </span>
              )}
              <div className="flex items-baseline justify-between gap-3">
                <h3 id={`${tier.id}-title`} className="text-lg font-semibold">{tierRangeLabel(tier)} lids</h3>
                <span className={`text-sm ${hi ? "text-white/60" : "text-muted"}`}>{tier.name}</span>
              </div>
              <p className={`mt-1 text-sm ${hi ? "text-white/70" : "text-muted"}`}>{tier.blurb}</p>

              <p className="mt-7 flex items-baseline gap-1.5">
                <span className="text-5xl font-semibold tracking-[-0.04em]">{money(unit)}</span>
                <span className={`text-sm ${hi ? "text-white/60" : "text-muted"}`}>/ lid</span>
              </p>
              <p className="mt-2 min-h-6 text-sm">
                {tier.discountPercent > 0 ? (
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${hi ? "bg-white/12 text-white" : "bg-success-soft text-success"}`}>
                    {tier.discountPercent}% off · save {money(BASE_PRICE_CENTS - unit)} per lid
                  </span>
                ) : (
                  <span className={`text-xs ${hi ? "text-white/60" : "text-muted"}`}>No minimum — order just one</span>
                )}
              </p>

              <ul className={`mt-7 flex-1 space-y-3 border-t pt-7 text-sm ${hi ? "border-white/12" : "border-line"}`}>
                {included.map((i) => (
                  <li key={i} className="flex gap-2.5">
                    <IconCheck width={18} height={18} className={`flex-none ${hi ? "text-accent" : "text-success"}`} />
                    <span className={hi ? "text-white/85" : "text-ink-2"}>{i}</span>
                  </li>
                ))}
              </ul>

              <ButtonLink href={`/design?qty=${tier.minQty}`} variant={hi ? "accent" : "secondary"} size="lg" className="mt-8 w-full">
                {tier.minQty === 1 ? "Start with 1" : `Start with ${tier.minQty}`}
              </ButtonLink>
            </article>
          );
        })}
      </div>
      <p className="mt-8 text-center text-sm text-muted">
        Discount applies to every lid in the order · {SHIPPING.freeShippingMinCents !== null ? <>Free shipping on orders over {money(SHIPPING.freeShippingMinCents)} ({money(SHIPPING.flatRateCents)} below)</> : <>Flat-rate shipping {money(SHIPPING.flatRateCents)}</>} · Prices in USD · More than {MAX_QUANTITY.toLocaleString()}?{" "}
        <a href="/contact" className="font-medium text-ink underline underline-offset-4">Get a quote</a>
      </p>
    </div>
  );
}
