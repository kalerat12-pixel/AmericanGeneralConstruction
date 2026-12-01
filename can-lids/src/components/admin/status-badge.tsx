import { statusLabel } from "@/lib/order-status";

const tones: Record<string, string> = {
  PENDING_PAYMENT: "bg-sand text-muted",
  NEW: "bg-accent text-white",
  PROOF_SENT: "bg-warn-soft text-warn",
  APPROVED: "bg-[#e6edfb] text-[#1d4ed8]",
  PRINTING: "bg-[#efe7fb] text-[#6b2fbf]",
  SHIPPED: "bg-success-soft text-success",
  CANCELLED: "bg-sand text-subtle line-through",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${tones[status] ?? "bg-sand"}`}>{statusLabel(status)}</span>;
}
