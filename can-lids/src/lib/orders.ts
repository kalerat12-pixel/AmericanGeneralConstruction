import "server-only";
import { randomBytes, randomInt } from "node:crypto";
import type { Order } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email/send";
import {
  adminNewOrderEmail,
  adminProofResponseEmail,
  orderConfirmationEmail,
  statusUpdateEmail,
} from "@/lib/email/templates";
import { adminEmail } from "@/lib/env";

export function newToken(bytes = 24): string {
  return randomBytes(bytes).toString("base64url");
}

/** Human-friendly order number like "LM-4827-31". */
export async function newOrderNumber(): Promise<string> {
  for (let i = 0; i < 8; i++) {
    const n = `LM-${randomInt(1000, 9999)}-${randomInt(10, 99)}`;
    const exists = await db.order.findUnique({ where: { orderNumber: n }, select: { id: true } });
    if (!exists) return n;
  }
  return `LM-${Date.now().toString(36).toUpperCase()}`;
}

export async function logEvent(orderId: string, type: string, message: string) {
  await db.orderEvent.create({ data: { orderId, type, message } });
}

export interface PaymentDetails {
  sessionId?: string;
  paymentIntentId?: string | null;
  amountTotal: number | null;
  shipping?: {
    name?: string | null;
    line1?: string | null;
    line2?: string | null;
    city?: string | null;
    state?: string | null;
    postalCode?: string | null;
    country?: string | null;
  } | null;
}

/**
 * Marks an order as paid exactly once (safe to call from both the webhook and
 * the confirmation page), then sends the confirmation emails.
 */
export async function markOrderPaid(orderId: string, payment: PaymentDetails): Promise<Order | null> {
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order) return null;
  if (order.status !== "PENDING_PAYMENT") return order; // already processed

  if (payment.amountTotal !== null && payment.amountTotal !== order.totalCents) {
    // Should never happen — the session was created from the server-side total.
    await logEvent(order.id, "payment_mismatch", `Paid ${payment.amountTotal} but expected ${order.totalCents}. Needs review.`);
    console.error(`[orders] amount mismatch on ${order.orderNumber}`);
  }

  const s = payment.shipping;
  const { count } = await db.order.updateMany({
    where: { id: order.id, status: "PENDING_PAYMENT" },
    data: {
      status: "NEW",
      paidAt: new Date(),
      stripePaymentIntentId: payment.paymentIntentId ?? undefined,
      shipName: s?.name ?? undefined,
      shipLine1: s?.line1 ?? undefined,
      shipLine2: s?.line2 ?? undefined,
      shipCity: s?.city ?? undefined,
      shipState: s?.state ?? undefined,
      shipPostalCode: s?.postalCode ?? undefined,
      shipCountry: s?.country ?? undefined,
    },
  });
  const updated = await db.order.findUnique({ where: { id: order.id } });
  if (count === 0 || !updated) return updated; // another request won the race

  await logEvent(order.id, "paid", "Payment received. Order is new and awaiting a proof.");
  await sendEmail({ to: updated.email, ...orderConfirmationEmail(updated) });
  const admin = adminEmail();
  if (admin) await sendEmail({ to: admin, ...adminNewOrderEmail(updated), replyTo: updated.email });
  return updated;
}

export async function notifyStatus(order: Order) {
  return sendEmail({ to: order.email, ...statusUpdateEmail(order) });
}

export async function notifyAdminProofResponse(order: Order, approved: boolean) {
  const admin = adminEmail();
  if (admin) await sendEmail({ to: admin, ...adminProofResponseEmail(order, approved), replyTo: order.email });
}
