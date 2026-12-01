import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { stripeConfigured } from "@/lib/env";
import { fulfilCheckoutSession } from "@/lib/fulfil";
import { hmac, safeEqual, signedFileUrl } from "@/lib/signing";
import { money } from "@/lib/format";
import { getColor } from "@/config/colors";
import { TURNAROUND_DAYS } from "@/config/pricing";
import { Container } from "@/components/ui/layout";
import { ButtonLink } from "@/components/ui/button";
import { IconCheck, IconMail, IconProof, IconTruck } from "@/components/ui/icons";
import type { Order } from "@/generated/prisma/client";

export const metadata: Metadata = { title: "Order confirmed", robots: { index: false } };
export const dynamic = "force-dynamic";

async function loadOrder(sp: { session_id?: string; order?: string; t?: string }): Promise<Order | null> {
  if (sp.session_id && stripeConfigured()) {
    if (!/^cs_[A-Za-z0-9_]+$/.test(sp.session_id)) return null;
    const session = await stripe().checkout.sessions.retrieve(sp.session_id).catch(() => null);
    if (!session) return null;
    // The webhook normally records payment first; this makes the page correct even if it hasn't arrived yet.
    if (session.payment_status === "paid") await fulfilCheckoutSession(session);
    const id = session.metadata?.orderId ?? session.client_reference_id;
    return id ? db.order.findUnique({ where: { id } }) : null;
  }
  if (sp.order && sp.t && safeEqual(hmac(sp.order, "mock-checkout"), sp.t)) {
    return db.order.findUnique({ where: { id: sp.order } });
  }
  return null;
}

export default async function ConfirmationPage({ searchParams }: { searchParams: Promise<{ session_id?: string; order?: string; t?: string }> }) {
  const order = await loadOrder(await searchParams);
  if (!order) notFound();
  const paid = order.status !== "PENDING_PAYMENT" && order.status !== "CANCELLED";
  const preview = order.previewKey ? signedFileUrl(order.previewKey, 3600, false) : null;

  return (
    <Container className="max-w-3xl py-14 sm:py-20">
      <div className="text-center">
        <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-success-soft text-success">
          <IconCheck width={28} height={28} strokeWidth={2.25} />
        </span>
        <h1 className="mt-6 text-4xl font-semibold tracking-[-0.035em] sm:text-5xl">{paid ? "Thanks — your order is in." : "Payment processing…"}</h1>
        <p className="mt-4 text-lg text-muted">
          {paid ? <>Order <strong className="text-ink">#{order.orderNumber}</strong>. A confirmation is on its way to <strong className="text-ink">{order.email}</strong>.</> : "We're waiting for your payment to confirm. You'll get an email as soon as it does."}
        </p>
      </div>

      <div className="mt-12 grid gap-6 rounded-3xl bg-white p-6 ring-1 ring-line shadow-card sm:grid-cols-[180px_1fr] sm:p-8">
        {preview && (
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-sand">
            <Image src={preview} alt="Preview of your logo on the lid" fill sizes="180px" unoptimized className="object-contain" />
          </div>
        )}
        <dl className={`grid grid-cols-2 gap-x-6 gap-y-3 text-[15px] ${preview ? "" : "sm:col-span-2"}`}>
          <dt className="text-muted">Business</dt><dd className="text-right font-medium">{order.businessName}</dd>
          <dt className="text-muted">Quantity</dt><dd className="text-right font-medium">{order.quantity} lid{order.quantity === 1 ? "" : "s"}</dd>
          <dt className="text-muted">Colors</dt><dd className="text-right font-medium">{getColor(order.lidColor)?.name} / {getColor(order.logoColor)?.name}</dd>
          <dt className="text-muted">Shipping</dt><dd className="text-right font-medium">{order.shippingCents === 0 ? "Free" : money(order.shippingCents)}</dd>
          <dt className="border-t border-line pt-3 font-semibold">Total</dt><dd className="border-t border-line pt-3 text-right font-semibold">{money(order.totalCents)}</dd>
        </dl>
      </div>

      <h2 className="mt-14 text-xl font-semibold">What happens next</h2>
      <ol className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { icon: IconMail, t: "Proof in your inbox", d: "Within 1 business day we email a digital proof." },
          { icon: IconProof, t: "You approve", d: "One click to approve, or ask for changes — free." },
          { icon: IconTruck, t: "We print & ship", d: `${TURNAROUND_DAYS.min}–${TURNAROUND_DAYS.max} business days, then tracking by email.` },
        ].map(({ icon: Icon, t, d }, i) => (
          <li key={t} className="rounded-2xl bg-sand-2 p-5 ring-1 ring-line">
            <Icon width={22} height={22} className="text-accent" />
            <p className="mt-4 font-semibold"><span className="sr-only">Step {i + 1}: </span>{t}</p>
            <p className="mt-1 text-sm text-muted">{d}</p>
          </li>
        ))}
      </ol>
      <div className="mt-12 text-center">
        <ButtonLink href="/" variant="secondary">Back to home</ButtonLink>
      </div>
    </Container>
  );
}
