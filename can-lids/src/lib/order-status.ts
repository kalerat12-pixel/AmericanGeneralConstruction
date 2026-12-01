/** Order lifecycle. Shared by the admin UI, emails and the server. */
export const ORDER_STATUSES = ["NEW", "PROOF_SENT", "APPROVED", "PRINTING", "SHIPPED"] as const;
export const ALL_STATUSES = ["PENDING_PAYMENT", ...ORDER_STATUSES, "CANCELLED"] as const;

export type OrderStatus = (typeof ALL_STATUSES)[number];

export const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING_PAYMENT: "Awaiting payment",
  NEW: "New",
  PROOF_SENT: "Proof sent",
  APPROVED: "Approved",
  PRINTING: "Printing",
  SHIPPED: "Shipped",
  CANCELLED: "Cancelled",
};

export function isStatus(s: string): s is OrderStatus {
  return (ALL_STATUSES as readonly string[]).includes(s);
}

export function statusLabel(s: string): string {
  return isStatus(s) ? STATUS_LABELS[s] : s;
}
