import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { signedFileUrl } from "@/lib/signing";
import { formatBytes, formatDateTime, money } from "@/lib/format";
import { getColor } from "@/config/colors";
import { getTier } from "@/config/pricing";
import { SITE } from "@/config/site";
import { trackingUrl } from "@/lib/tracking";
import { StatusBadge } from "@/components/admin/status-badge";
import { ProofForm, StatusForm } from "@/components/admin/order-forms";
import { IconDownload, IconExternal } from "@/components/ui/icons";

export default async function AdminOrder({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const order = await db.order.findUnique({ where: { id }, include: { events: { orderBy: { createdAt: "desc" } } } });
  if (!order) notFound();

  const file = (key: string, download = false) => signedFileUrl(key, 600, false) + (download ? "&download=1" : "");
  const card = "rounded-2xl bg-white p-6 ring-1 ring-line";
  const track = trackingUrl(order.carrier, order.trackingNumber);
  const lid = getColor(order.lidColor);
  const logo = getColor(order.logoColor);

  return (
    <>
      <Link href="/admin" className="text-sm text-muted hover:text-ink">← All orders</Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">Order #{order.orderNumber}</h1>
        <StatusBadge status={order.status} />
        <span className="text-sm text-muted">Placed {formatDateTime(order.createdAt)}</span>
      </div>

      {order.changeRequest && (
        <div className="mt-6 rounded-2xl bg-warn-soft p-5 text-warn ring-1 ring-warn/20">
          <p className="font-semibold">Customer requested changes{order.changesRequestedAt ? ` · ${formatDateTime(order.changesRequestedAt)}` : ""}</p>
          <p className="mt-1 whitespace-pre-line text-ink-2">{order.changeRequest}</p>
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          <section className={card} aria-labelledby="design-h">
            <h2 id="design-h" className="font-semibold">Design</h2>
            <div className="mt-4 grid gap-6 sm:grid-cols-2">
              <figure>
                <div className="aspect-square overflow-hidden rounded-xl bg-sand">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {order.previewKey && <img src={file(order.previewKey)} alt="Customer's on-screen preview" className="h-full w-full object-contain" />}
                </div>
                <figcaption className="mt-2 text-xs text-muted">Customer preview</figcaption>
              </figure>
              <figure>
                <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl bg-[repeating-conic-gradient(#eee_0_25%,#fff_0_50%)] bg-[length:20px_20px] p-4 ring-1 ring-line">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={file(order.logoKey)} alt="Uploaded logo file" className="max-h-full max-w-full object-contain" />
                </div>
                <figcaption className="mt-2 flex items-center justify-between text-xs text-muted">
                  <span>{order.logoFileName} · {formatBytes(order.logoSize)}</span>
                  <a href={file(order.logoKey, true)} className="inline-flex items-center gap-1 font-semibold text-ink hover:text-accent"><IconDownload width={14} height={14} />Download</a>
                </figcaption>
              </figure>
            </div>
            <dl className="mt-6 grid grid-cols-2 gap-y-2 text-sm sm:grid-cols-4">
              <dt className="text-muted">Lid</dt><dd className="flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded-full ring-1 ring-line" style={{ background: lid?.hex }} />{lid?.name}</dd>
              <dt className="text-muted">Logo</dt><dd className="flex items-center gap-1.5"><span className="h-3.5 w-3.5 rounded-full ring-1 ring-line" style={{ background: logo?.hex }} />{logo?.name}</dd>
              <dt className="text-muted">Engrave</dt><dd>{order.logoMode === "shape" ? "Whole shape" : `${order.logoMode} parts (${order.logoThreshold})`}</dd>
              <dt className="text-muted">Size</dt><dd>{order.logoScale}% of area</dd>
            </dl>
            {order.notes && <p className="mt-5 rounded-xl bg-sand-2 p-4 text-sm"><strong>Customer notes:</strong> <span className="whitespace-pre-line">{order.notes}</span></p>}
          </section>

          <section className={card} aria-labelledby="proof-h">
            <div className="flex items-center justify-between">
              <h2 id="proof-h" className="font-semibold">Proof</h2>
              <a href={`${SITE.url}/proof/${order.proofToken}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink">Customer proof page <IconExternal width={14} height={14} /></a>
            </div>
            {order.proofSentAt && <p className="mt-2 text-sm text-muted">Last sent {formatDateTime(order.proofSentAt)}{order.approvedAt ? ` · approved ${formatDateTime(order.approvedAt)}` : ""}</p>}
            <div className="mt-4">
              {order.status === "PENDING_PAYMENT" || order.status === "CANCELLED" ? (
                <p className="text-sm text-muted">Proofs can be sent once the order is paid.</p>
              ) : (
                <ProofForm orderId={order.id} defaultMessage={order.proofMessage ?? ""} resend={!!order.proofSentAt} />
              )}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className={card} aria-labelledby="status-h">
            <h2 id="status-h" className="mb-4 font-semibold">Status & tracking</h2>
            <StatusForm order={order} />
            {track && <a href={track} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink">Track package <IconExternal width={14} height={14} /></a>}
          </section>

          <section className={card} aria-labelledby="cust-h">
            <h2 id="cust-h" className="font-semibold">Customer</h2>
            <dl className="mt-3 space-y-1.5 text-sm">
              <div><dt className="sr-only">Business</dt><dd className="font-medium">{order.businessName}</dd></div>
              <div><dt className="sr-only">Contact</dt><dd>{order.contactName}</dd></div>
              <div><dt className="sr-only">Email</dt><dd><a href={`mailto:${order.email}`} className="underline underline-offset-4">{order.email}</a></dd></div>
              {order.phone && <div><dt className="sr-only">Phone</dt><dd>{order.phone}</dd></div>}
            </dl>
            <h3 className="mt-5 text-sm font-semibold">Ship to</h3>
            <address className="mt-1 text-sm not-italic text-ink-2">
              {order.shipLine1 ? <>{order.shipName}<br />{order.shipLine1}{order.shipLine2 ? <>, {order.shipLine2}</> : null}<br />{order.shipCity}, {order.shipState} {order.shipPostalCode}<br />{order.shipCountry}</> : <span className="text-muted">Not collected yet</span>}
            </address>
          </section>

          <section className={card} aria-labelledby="pay-h">
            <h2 id="pay-h" className="font-semibold">Payment</h2>
            <dl className="mt-3 grid grid-cols-2 gap-y-1.5 text-sm">
              <dt className="text-muted">{order.quantity} × {money(Math.round(order.subtotalCents / order.quantity))}{getTier(order.packId)?.discountPercent ? ` (${getTier(order.packId)!.discountPercent}% off)` : ""}</dt><dd className="text-right">{money(order.subtotalCents)}</dd>
              <dt className="text-muted">Shipping</dt><dd className="text-right">{order.shippingCents === 0 ? "Free" : money(order.shippingCents)}</dd>
              <dt className="font-semibold">Total</dt><dd className="text-right font-semibold">{money(order.totalCents)}</dd>
              <dt className="text-muted">Paid</dt><dd className="text-right">{order.paidAt ? formatDateTime(order.paidAt) : "—"}</dd>
            </dl>
            {order.stripePaymentIntentId && <a href={`https://dashboard.stripe.com/${process.env.STRIPE_SECRET_KEY?.startsWith("sk_test") ? "test/" : ""}payments/${order.stripePaymentIntentId}`} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-muted hover:text-ink">View in Stripe <IconExternal width={14} height={14} /></a>}
          </section>

          <section className={card} aria-labelledby="hist-h">
            <h2 id="hist-h" className="font-semibold">History</h2>
            <ol className="mt-3 space-y-3 text-sm">
              {order.events.map((e) => (
                <li key={e.id} className="border-l-2 border-line pl-3"><p>{e.message}</p><p className="text-xs text-muted">{formatDateTime(e.createdAt)}</p></li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </>
  );
}
