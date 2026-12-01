import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { db } from "@/lib/db";
import { storage } from "@/lib/storage";
import { stripe } from "@/lib/stripe";
import { checkoutSchema, fieldErrors } from "@/lib/validation";
import { computeTotals, CURRENCY, SHIPPING } from "@/config/pricing";
import { getColor } from "@/config/colors";
import { SITE } from "@/config/site";
import { logEvent, newOrderNumber, newToken } from "@/lib/orders";
import { mockCheckoutEnabled } from "@/lib/env";
import { hmac } from "@/lib/signing";
import { sniffImageType } from "@/lib/file-types";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const rl = rateLimit(`checkout:${clientIp(request.headers)}`, 20, 60 * 60 * 1000);
  if (!rl.ok) return NextResponse.json({ error: "Too many attempts. Please try again later." }, { status: 429 });

  const parsed = checkoutSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please fix the highlighted fields.", fields: fieldErrors(parsed.error) },
      { status: 400 },
    );
  }
  const input = parsed.data;
  if (input.website) return NextResponse.json({ error: "Invalid submission." }, { status: 400 });

  // The price is ALWAYS computed here from config — never taken from the browser.
  const totals = computeTotals(input.quantity);
  if (!totals) return NextResponse.json({ error: "Invalid quantity.", fields: { quantity: "Invalid quantity." } }, { status: 400 });

  const upload = await db.upload.findUnique({ where: { id: input.uploadId } });
  if (!upload || !upload.verified || upload.orderId || upload.expiresAt < new Date()) {
    return NextResponse.json(
      { error: "Your logo upload expired. Please upload it again.", fields: { uploadId: "Please upload your logo again." } },
      { status: 400 },
    );
  }

  // Optional client-rendered mockup (used as the thumbnail in emails / admin).
  let previewBytes: Uint8Array | null = null;
  if (input.previewDataUrl) {
    const b = Buffer.from(input.previewDataUrl.slice("data:image/png;base64,".length), "base64");
    if (sniffImageType(b) === "image/png" && b.length <= 2_000_000) previewBytes = new Uint8Array(b);
  }

  const orderNumber = await newOrderNumber();
  const order = await db.order.create({
    data: {
      orderNumber,
      status: "PENDING_PAYMENT",
      packId: totals.tier.id,
      quantity: totals.quantity,
      subtotalCents: totals.subtotalCents,
      shippingCents: totals.shippingCents,
      totalCents: totals.totalCents,
      currency: CURRENCY,
      businessName: input.businessName,
      contactName: input.contactName,
      email: input.email,
      phone: input.phone,
      notes: input.notes,
      lidColor: input.lidColor,
      // Single-color lids: the logo is engraved, so it is the lid color.
      logoColor: input.lidColor,
      logoMode: input.logoMode,
      logoThreshold: input.logoThreshold,
      logoScale: input.logoScale,
      logoKey: upload.key,
      logoFileName: upload.fileName,
      logoMimeType: upload.mimeType,
      logoSize: upload.size,
      permissionConfirmedAt: new Date(),
      proofToken: newToken(24),
    },
  });
  await db.upload.update({ where: { id: upload.id }, data: { orderId: order.id } });

  if (previewBytes) {
    const previewKey = `previews/${order.id}.png`;
    try {
      await storage().put(previewKey, previewBytes, "image/png");
      await db.order.update({ where: { id: order.id }, data: { previewKey } });
    } catch (err) {
      console.error("[checkout] failed to store preview", err);
    }
  }
  await logEvent(order.id, "created", "Order created; awaiting payment. Customer confirmed logo permission.");

  if (mockCheckoutEnabled()) {
    const t = hmac(order.id, "mock-checkout");
    return NextResponse.json({ url: `/checkout/mock?order=${order.id}&t=${t}` });
  }

  const lid = getColor(input.lidColor)?.name ?? input.lidColor;
  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "payment",
    client_reference_id: order.id,
    customer_email: order.email,
    metadata: { orderId: order.id, orderNumber },
    payment_intent_data: { metadata: { orderId: order.id, orderNumber } },
    line_items: [
      {
        quantity: totals.quantity,
        price_data: {
          currency: CURRENCY,
          unit_amount: totals.unitCents,
          product_data: {
            name: `Custom logo can lid${totals.tier.discountPercent ? ` (${totals.tier.discountPercent}% volume discount)` : ""}`,
            description: `${lid} lid with your logo engraved. Printed after you approve your digital proof.`,
          },
        },
      },
    ],
    shipping_address_collection: {
      allowed_countries: [...SHIPPING.allowedCountries] as Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry[],
    },
    shipping_options: [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          display_name: totals.shippingCents === 0 ? SHIPPING.freeLabel : SHIPPING.label,
          fixed_amount: { amount: totals.shippingCents, currency: CURRENCY },
          delivery_estimate: {
            minimum: { unit: "business_day", value: SHIPPING.deliveryEstimateDays.min },
            maximum: { unit: "business_day", value: SHIPPING.deliveryEstimateDays.max },
          },
        },
      },
    ],
    phone_number_collection: { enabled: !order.phone },
    success_url: `${SITE.url}/order/confirmation?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${SITE.url}/design?canceled=1`,
    expires_at: Math.floor(Date.now() / 1000) + 60 * 60 * 2,
  };

  try {
    const session = await stripe().checkout.sessions.create(params, { idempotencyKey: `order-${order.id}` });
    await db.order.update({ where: { id: order.id }, data: { stripeSessionId: session.id } });
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[checkout] Stripe error", err);
    return NextResponse.json({ error: "We couldn't start checkout. Please try again in a moment." }, { status: 502 });
  }
}
