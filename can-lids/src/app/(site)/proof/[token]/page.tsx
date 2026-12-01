import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { signedFileUrl } from "@/lib/signing";
import { COLOR_VARIATION_NOTE, getColor } from "@/config/colors";
import { TURNAROUND_DAYS } from "@/config/pricing";
import { statusLabel } from "@/lib/order-status";
import { Container } from "@/components/ui/layout";
import { Badge } from "@/components/ui/layout";
import { ProofActions } from "./proof-actions";

export const metadata: Metadata = { title: "Review your proof", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ProofPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) notFound();
  const order = await db.order.findUnique({ where: { proofToken: token } });
  if (!order || order.status === "PENDING_PAYMENT") notFound();

  const proofImg = order.proofKey ? signedFileUrl(order.proofKey, 3600, false) : null;
  const previewImg = order.previewKey ? signedFileUrl(order.previewKey, 3600, false) : null;
  const img = proofImg ?? previewImg;
  const awaiting = order.status === "PROOF_SENT";
  const approved = ["APPROVED", "PRINTING", "SHIPPED"].includes(order.status);

  return (
    <Container className="max-w-5xl py-12 sm:py-16">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">Your proof</h1>
        <Badge tone={approved ? "success" : awaiting ? "warn" : "neutral"}>{statusLabel(order.status)}</Badge>
      </div>
      <p className="mt-2 text-muted">Order #{order.orderNumber} · {order.businessName}</p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-sand ring-1 ring-line">
          {img ? (
            <Image src={img} alt={`Proof: ${getColor(order.lidColor)?.name} lid with your logo engraved into the top`} fill unoptimized className="object-contain p-4" />
          ) : (
            <p className="grid h-full place-items-center text-muted">Your proof is being prepared.</p>
          )}
        </div>
        <div className="space-y-6">
          <dl className="grid grid-cols-2 gap-y-3 rounded-3xl bg-white p-6 text-[15px] ring-1 ring-line">
            <dt className="text-muted">Color</dt><dd className="text-right font-medium">{getColor(order.lidColor)?.name}</dd>
            <dt className="text-muted">Logo</dt><dd className="text-right font-medium">Engraved</dd>
            <dt className="text-muted">Quantity</dt><dd className="text-right font-medium">{order.quantity} lids</dd>
            <dt className="text-muted">Print area</dt><dd className="text-right font-medium">33 × 12 mm</dd>
          </dl>
          <p className="px-1 text-[13px] text-muted">{COLOR_VARIATION_NOTE}</p>
          {order.proofMessage && (
            <div className="rounded-3xl bg-sand-2 p-6 ring-1 ring-line">
              <p className="text-sm font-semibold">Note from our team</p>
              <p className="mt-2 whitespace-pre-line text-[15px] text-ink-2">{order.proofMessage}</p>
            </div>
          )}
          {awaiting && <ProofActions token={token} changesPending={!!order.changeRequest} />}
          {approved && (
            <p className="rounded-3xl bg-success-soft p-6 text-success">
              <strong>Approved{order.approvedAt ? ` on ${order.approvedAt.toLocaleDateString("en-US", { dateStyle: "medium" })}` : ""}.</strong> Production takes {TURNAROUND_DAYS.min}–{TURNAROUND_DAYS.max} business days — we&apos;ll email tracking when it ships.
            </p>
          )}
          {order.status === "NEW" && <p className="rounded-3xl bg-sand-2 p-6 text-muted">We&apos;re preparing your proof — you&apos;ll get an email within 1 business day.</p>}
        </div>
      </div>
    </Container>
  );
}
