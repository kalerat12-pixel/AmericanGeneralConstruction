import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin-auth";
import { ALL_STATUSES, ORDER_STATUSES, statusLabel } from "@/lib/order-status";
import { formatDateTime, money } from "@/lib/format";
import { getColor } from "@/config/colors";
import { StatusBadge } from "@/components/admin/status-badge";
import type { Prisma } from "@/generated/prisma/client";

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  await requireAdmin();
  const { status = "ACTIVE", q = "" } = await searchParams;
  const query = q.trim().slice(0, 100);

  const where: Prisma.OrderWhereInput = {};
  if (status === "ACTIVE") where.status = { in: ["NEW", "PROOF_SENT", "APPROVED", "PRINTING"] };
  else if (status !== "ALL" && (ALL_STATUSES as readonly string[]).includes(status)) where.status = status;
  else if (status === "ALL") where.status = { not: "PENDING_PAYMENT" };
  if (query) where.OR = [{ orderNumber: { contains: query } }, { businessName: { contains: query } }, { email: { contains: query } }];

  const [orders, grouped] = await Promise.all([
    db.order.findMany({ where, orderBy: { createdAt: "desc" }, take: 200 }),
    db.order.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const count = (s: string) => grouped.find((g) => g.status === s)?._count._all ?? 0;
  const tabs = [
    { id: "ACTIVE", label: "Active", n: ["NEW", "PROOF_SENT", "APPROVED", "PRINTING"].reduce((a, s) => a + count(s), 0) },
    ...ORDER_STATUSES.map((s) => ({ id: s, label: statusLabel(s), n: count(s) })),
    { id: "ALL", label: "All paid", n: grouped.filter((g) => g.status !== "PENDING_PAYMENT").reduce((a, g) => a + g._count._all, 0) },
    { id: "PENDING_PAYMENT", label: "Unpaid", n: count("PENDING_PAYMENT") },
  ];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-2xl font-semibold">Orders</h1>
        <form className="flex gap-2">
          <input type="hidden" name="status" value={status} />
          <label htmlFor="q" className="sr-only">Search orders</label>
          <input id="q" name="q" defaultValue={query} placeholder="Order #, business or email" className="h-10 w-64 rounded-full border border-line-strong bg-white px-4 text-sm" />
          <button className="h-10 rounded-full bg-ink px-4 text-sm font-semibold text-white">Search</button>
        </form>
      </div>
      <nav aria-label="Filter by status" className="mt-6 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link key={t.id} href={`/admin?status=${t.id}${query ? `&q=${encodeURIComponent(query)}` : ""}`} aria-current={status === t.id ? "page" : undefined}
            className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium ring-1 ${status === t.id ? "bg-ink text-white ring-ink" : "bg-white text-ink-2 ring-line hover:ring-ink"}`}>
            {t.label}<span className={`rounded-full px-1.5 text-xs ${status === t.id ? "bg-white/20" : "bg-sand"}`}>{t.n}</span>
          </Link>
        ))}
      </nav>
      <div className="mt-6 overflow-x-auto rounded-2xl bg-white ring-1 ring-line">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-line bg-sand-2 text-xs tracking-wide text-muted uppercase">
            <tr><th className="px-4 py-3 font-semibold">Order</th><th className="px-4 py-3 font-semibold">Customer</th><th className="px-4 py-3 font-semibold">Pack</th><th className="px-4 py-3 font-semibold">Colors</th><th className="px-4 py-3 font-semibold">Total</th><th className="px-4 py-3 font-semibold">Status</th><th className="px-4 py-3 font-semibold">Placed</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {orders.length === 0 && <tr><td colSpan={7} className="px-4 py-12 text-center text-muted">No orders here yet.</td></tr>}
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-sand-2">
                <td className="px-4 py-3"><Link href={`/admin/orders/${o.id}`} className="font-semibold underline-offset-4 hover:underline">#{o.orderNumber}</Link>{o.changeRequest && <span className="ml-2 rounded bg-warn-soft px-1.5 py-0.5 text-[11px] font-semibold text-warn">changes requested</span>}</td>
                <td className="px-4 py-3"><span className="block font-medium">{o.businessName}</span><span className="text-muted">{o.email}</span></td>
                <td className="px-4 py-3">{o.quantity}</td>
                <td className="px-4 py-3"><span className="inline-flex items-center gap-1.5"><span className="h-4 w-4 rounded-full ring-1 ring-line" style={{ background: getColor(o.lidColor)?.hex }} /><span className="h-4 w-4 rounded-full ring-1 ring-line" style={{ background: getColor(o.logoColor)?.hex }} /></span></td>
                <td className="px-4 py-3">{money(o.totalCents)}</td>
                <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                <td className="px-4 py-3 text-muted">{formatDateTime(o.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
