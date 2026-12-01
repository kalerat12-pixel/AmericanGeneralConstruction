import "server-only";
import type Stripe from "stripe";
import { markOrderPaid } from "@/lib/orders";

/** Records a paid Checkout Session against its order (idempotent). */
export async function fulfilCheckoutSession(session: Stripe.Checkout.Session) {
  const orderId = session.metadata?.orderId ?? session.client_reference_id;
  if (!orderId) return null;
  const addr = session.collected_information?.shipping_details?.address;
  return markOrderPaid(orderId, {
    sessionId: session.id,
    paymentIntentId: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id,
    amountTotal: session.amount_total,
    shipping: {
      name: session.collected_information?.shipping_details?.name ?? session.customer_details?.name,
      line1: addr?.line1,
      line2: addr?.line2,
      city: addr?.city,
      state: addr?.state,
      postalCode: addr?.postal_code,
      country: addr?.country,
    },
  });
}
