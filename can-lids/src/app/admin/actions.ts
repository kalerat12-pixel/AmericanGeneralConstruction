"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { storage } from "@/lib/storage";
import { ADMIN_COOKIE, checkAdminPassword, createSessionToken, requireAdmin } from "@/lib/admin-auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { isStatus, statusLabel } from "@/lib/order-status";
import { logEvent, notifyStatus } from "@/lib/orders";
import { sniffImageType } from "@/lib/file-types";
import { CARRIERS } from "@/lib/tracking";
import { isProd } from "@/lib/env";

export async function login(_prev: { error?: string }, formData: FormData): Promise<{ error?: string }> {
  const rl = rateLimit(`admin-login:${clientIp(await headers())}`, 8, 15 * 60 * 1000);
  if (!rl.ok) return { error: `Too many attempts. Try again in ${Math.ceil(rl.retryAfterSec / 60)} minutes.` };
  if (!process.env.ADMIN_PASSWORD) return { error: "ADMIN_PASSWORD is not set on the server." };
  if (!checkAdminPassword(String(formData.get("password") ?? ""))) return { error: "Incorrect password." };
  const { value, maxAge } = createSessionToken();
  (await cookies()).set(ADMIN_COOKIE, value, { httpOnly: true, secure: isProd, sameSite: "lax", path: "/", maxAge });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect("/admin/login");
}

const updateSchema = z.object({
  orderId: z.string().min(1).max(64),
  status: z.string().refine(isStatus, "Invalid status"),
  carrier: z.enum(CARRIERS).optional().or(z.literal("")),
  trackingNumber: z.string().trim().max(64).regex(/^[A-Za-z0-9 -]*$/, "Tracking numbers use letters, numbers and dashes.").optional(),
  notify: z.boolean(),
});

export async function updateOrder(_prev: { error?: string; ok?: string }, formData: FormData) {
  await requireAdmin();
  const parsed = updateSchema.safeParse({
    orderId: formData.get("orderId"),
    status: formData.get("status"),
    carrier: formData.get("carrier") ?? "",
    trackingNumber: formData.get("trackingNumber") ?? "",
    notify: formData.get("notify") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const { orderId, status, carrier, trackingNumber, notify } = parsed.data;
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order) return { error: "Order not found." };
  if (status === "SHIPPED" && !trackingNumber) return { error: "Add a tracking number before marking as shipped." };

  const statusChanged = order.status !== status;
  const updated = await db.order.update({
    where: { id: orderId },
    data: {
      status,
      carrier: carrier || null,
      trackingNumber: trackingNumber || null,
      shippedAt: status === "SHIPPED" && !order.shippedAt ? new Date() : order.shippedAt,
      approvedAt: status === "APPROVED" && !order.approvedAt ? new Date() : order.approvedAt,
      proofSentAt: status === "PROOF_SENT" && !order.proofSentAt ? new Date() : order.proofSentAt,
    },
  });
  if (statusChanged) await logEvent(orderId, "status", `Status changed: ${statusLabel(order.status)} → ${statusLabel(status)}`);
  if (trackingNumber && trackingNumber !== order.trackingNumber) await logEvent(orderId, "tracking", `Tracking added: ${carrier ?? ""} ${trackingNumber}`);

  let emailed = false;
  if (notify && statusChanged && ["PROOF_SENT", "APPROVED", "PRINTING", "SHIPPED", "CANCELLED"].includes(status)) {
    emailed = (await notifyStatus(updated)).ok;
    if (emailed) await logEvent(orderId, "email", `Emailed customer: ${statusLabel(status)}`);
  }
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin");
  return { ok: statusChanged ? `Saved. ${emailed ? "Customer emailed." : "No email sent."}` : "Saved." };
}

export async function sendProof(_prev: { error?: string; ok?: string }, formData: FormData) {
  await requireAdmin();
  const orderId = String(formData.get("orderId") ?? "");
  const message = String(formData.get("message") ?? "").trim().slice(0, 2000) || null;
  const file = formData.get("proof");
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order) return { error: "Order not found." };
  if (order.status === "PENDING_PAYMENT" || order.status === "CANCELLED") return { error: "This order isn't paid." };

  let proofKey = order.proofKey;
  let proofMimeType = order.proofMimeType;
  if (file instanceof File && file.size > 0) {
    if (file.size > 5 * 1024 * 1024) return { error: "Proof image must be under 5 MB." };
    const bytes = new Uint8Array(await file.arrayBuffer());
    const type = sniffImageType(bytes);
    if (type !== "image/png" && type !== "image/jpeg") return { error: "Proof must be a PNG or JPG image." };
    proofKey = `proofs/${order.id}-${Date.now()}.${type === "image/png" ? "png" : "jpg"}`;
    proofMimeType = type;
    await storage().put(proofKey, bytes, type);
  }

  const updated = await db.order.update({
    where: { id: orderId },
    data: { status: "PROOF_SENT", proofKey, proofMimeType, proofMessage: message, proofSentAt: new Date(), changeRequest: null, changesRequestedAt: null },
  });
  await logEvent(orderId, "proof_sent", `Proof sent to customer${proofKey !== order.proofKey ? " (new image)" : ""}.`);
  const sent = await notifyStatus(updated);
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin");
  return sent.ok ? { ok: "Proof emailed to the customer." } : { error: "Proof saved, but the email failed to send. Check your email settings." };
}
