import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { mockCheckoutEnabled } from "@/lib/env";
import { hmac, safeEqual } from "@/lib/signing";
import { markOrderPaid } from "@/lib/orders";
import { money } from "@/lib/format";
import { Container } from "@/components/ui/layout";
import { Field, Input } from "@/components/ui/form";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Test checkout", robots: { index: false } };
export const dynamic = "force-dynamic";

/**
 * TEST ONLY: stands in for Stripe Checkout when no Stripe keys are set, so the
 * whole order flow can be reviewed (see mockCheckoutEnabled). Disabled in production.
 */
export default async function MockCheckout({ searchParams }: { searchParams: Promise<{ order?: string; t?: string }> }) {
  if (!mockCheckoutEnabled()) notFound();
  const { order: orderId = "", t = "" } = await searchParams;
  if (!safeEqual(hmac(orderId, "mock-checkout"), t)) notFound();
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order) notFound();
  if (order.status !== "PENDING_PAYMENT") redirect(`/order/confirmation?order=${order.id}&t=${t}`);

  async function pay(formData: FormData) {
    "use server";
    if (!mockCheckoutEnabled()) notFound();
    const id = String(formData.get("order"));
    const token = String(formData.get("t"));
    if (!safeEqual(hmac(id, "mock-checkout"), token)) notFound();
    const o = await db.order.findUnique({ where: { id } });
    if (!o) notFound();
    const str = (k: string) => String(formData.get(k) ?? "").trim().slice(0, 120) || null;
    await markOrderPaid(id, {
      amountTotal: o.totalCents,
      shipping: { name: str("name"), line1: str("line1"), line2: str("line2"), city: str("city"), state: str("state"), postalCode: str("postalCode"), country: "US" },
    });
    redirect(`/order/confirmation?order=${id}&t=${token}`);
  }

  return (
    <Container className="max-w-xl py-14">
      <p className="rounded-2xl bg-warn-soft px-4 py-3 text-sm font-medium text-warn">
        Test mode — Stripe keys aren&apos;t configured, so this simulated checkout stands in for Stripe. No card is charged.
      </p>
      <h1 className="mt-8 text-3xl font-semibold">Checkout</h1>
      <p className="mt-2 text-muted">Order #{order.orderNumber} · {order.quantity} lids · <strong className="text-ink">{money(order.totalCents)}</strong></p>
      <form action={pay} className="mt-8 grid gap-4 rounded-3xl bg-white p-6 ring-1 ring-line sm:grid-cols-2">
        <input type="hidden" name="order" value={order.id} />
        <input type="hidden" name="t" value={t} />
        <div className="sm:col-span-2"><Field label="Ship to (name)" htmlFor="name"><Input id="name" name="name" defaultValue={order.contactName} required /></Field></div>
        <div className="sm:col-span-2"><Field label="Address" htmlFor="line1"><Input id="line1" name="line1" defaultValue="123 Sample St" required /></Field></div>
        <div className="sm:col-span-2"><Field label="Apt / suite" htmlFor="line2" optional><Input id="line2" name="line2" /></Field></div>
        <Field label="City" htmlFor="city"><Input id="city" name="city" defaultValue="Springfield" required /></Field>
        <Field label="State" htmlFor="state"><Input id="state" name="state" defaultValue="IL" required /></Field>
        <Field label="ZIP" htmlFor="postalCode"><Input id="postalCode" name="postalCode" defaultValue="62701" required /></Field>
        <div className="flex items-end"><Button type="submit" size="lg" className="w-full">Simulate payment</Button></div>
      </form>
    </Container>
  );
}
