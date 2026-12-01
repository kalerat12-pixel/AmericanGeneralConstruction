"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { proofResponseSchema } from "@/lib/validation";
import { logEvent, notifyAdminProofResponse, notifyStatus } from "@/lib/orders";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export interface ProofActionState {
  ok?: boolean;
  error?: string;
  message?: string;
}

export async function respondToProof(_prev: ProofActionState, formData: FormData): Promise<ProofActionState> {
  const rl = rateLimit(`proof:${clientIp(await headers())}`, 20, 60 * 60 * 1000);
  if (!rl.ok) return { error: "Too many attempts. Please try again later." };

  const token = String(formData.get("token") ?? "");
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return { error: "Invalid link." };
  const parsed = proofResponseSchema.safeParse({
    action: formData.get("action"),
    confirm: formData.get("confirm") === "on" ? true : undefined,
    message: formData.get("message") ?? undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the form." };

  const order = await db.order.findUnique({ where: { proofToken: token } });
  if (!order) return { error: "We couldn't find that proof." };
  if (order.status !== "PROOF_SENT") return { error: "This proof isn't awaiting a response." };

  if (parsed.data.action === "approve") {
    const updated = await db.order.update({
      where: { id: order.id },
      data: { status: "APPROVED", approvedAt: new Date(), changeRequest: null, changesRequestedAt: null },
    });
    await logEvent(order.id, "approved", "Customer approved the proof.");
    await notifyStatus(updated);
    await notifyAdminProofResponse(updated, true);
  } else {
    const updated = await db.order.update({
      where: { id: order.id },
      data: { changeRequest: parsed.data.message, changesRequestedAt: new Date() },
    });
    await logEvent(order.id, "changes_requested", `Customer requested changes: ${parsed.data.message}`);
    await notifyAdminProofResponse(updated, false);
  }
  revalidatePath(`/proof/${token}`);
  return { ok: true, message: parsed.data.action === "approve" ? "approved" : "changes" };
}
