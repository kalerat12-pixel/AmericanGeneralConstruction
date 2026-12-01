import { PACKS, perLidCents, savingsVsBaseline, SHIPPING } from "@/config/pricing";
import { money, moneyShort } from "@/lib/format";
import { ButtonLink } from "@/components/ui/button";
import { IconCheck } from "@/components/ui/icons";

const included = [
  "Your logo engraved in a second color",
  "Free digital proof & unlimited revisions",
  "Fits 12 oz and 16 oz cans",
  "Ships in 5–7 business days after approval",
];

export function PricingCards() {
  return (
    <div className="grid gap-5 md:grid-cols-3 md:items-stretch">
      {PACKS.map((pack) => {
        const per = perLidCents(pack);
        const save = savingsVsBaseline(pack);
        const hi = pack.highlight;
        return (
          <article
            key={pack.id}
            className={`reveal relative flex flex-col rounded-3xl p-7 sm:p-8 ${
              hi ? "bg-ink text-white shadow-lift md:-my-3 md:py-11" : "bg-white ring-1 ring-line shadow-card"
            }`}
            aria-labelledby={`${pack.id}-title`}
          >
            {pack.badge && (
              <span
                className={`absolute -top-3 left-7 rounded-full px-3 py-1 text-xs font-semibold ${
                  hi ? "bg-accent text-white" : "bg-ink text-white"
                }`}
              >
                {pack.badge}
              </span>
            )}
            <div className="flex items-baseline justify-between gap-4">
              <h3 id={`${pack.id}-title`} className="text-lg font-semibold">
                {pack.quantity} lids
              </h3>
              <span className={`text-sm ${hi ? "text-white/60" : "text-muted"}`}>{pack.name}</span>
            </div>
            <p className={`mt-1 text-sm ${hi ? "text-white/70" : "text-muted"}`}>{pack.blurb}</p>

            <p className="mt-7 flex items-baseline gap-1.5">
              <span className="text-5xl font-semibold tracking-[-0.04em]">{moneyShort(pack.priceCents)}</span>
              <span className={`text-sm ${hi ? "text-white/60" : "text-muted"}`}>/ pack</span>
            </p>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-sm">
              <span className="font-semibold">{money(per)} per lid</span>
              {save.cents > 0 ? (
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${hi ? "bg-white/12 text-white" : "bg-success-soft text-success"}`}>
                  Save {save.percent}% · {moneyShort(save.cents)} vs 20-pack
                </span>
              ) : (
                <span className={`text-xs ${hi ? "text-white/60" : "text-muted"}`}>Base price</span>
              )}
            </p>

            <ul className={`mt-7 space-y-3 border-t pt-7 text-sm ${hi ? "border-white/12" : "border-line"}`}>
              {included.map((i) => (
                <li key={i} className="flex gap-2.5">
                  <IconCheck width={18} height={18} className={hi ? "text-accent" : "text-success"} />
                  <span className={hi ? "text-white/85" : "text-ink-2"}>{i}</span>
                </li>
              ))}
            </ul>

            <ButtonLink
              href={`/design?pack=${pack.id}`}
              variant={hi ? "accent" : "secondary"}
              size="lg"
              className="mt-8 w-full"
            >
              Start with {pack.quantity}
            </ButtonLink>
          </article>
        );
      })}
      <p className="text-center text-sm text-muted md:col-span-3">
        Flat-rate shipping {money(SHIPPING.flatRateCents)} per order · Prices in USD · Need more than 100? <a href="/contact" className="font-medium text-ink underline underline-offset-4">Get a quote</a>
      </p>
    </div>
  );
}
