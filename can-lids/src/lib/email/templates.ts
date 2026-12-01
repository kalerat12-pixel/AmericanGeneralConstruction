import "server-only";
import type { Order } from "@/generated/prisma/client";
import { SITE } from "@/config/site";
import { getColor } from "@/config/colors";
import { TURNAROUND_DAYS } from "@/config/pricing";
import { money } from "@/lib/format";
import { signedFileUrl } from "@/lib/signing";
import { trackingUrl } from "@/lib/tracking";

const INK = "#0E0F11";
const MUTED = "#5B5F66";
const ACCENT = "#D6361C";
const LINE = "#E7E6E1";

export function esc(s: string | null | undefined): string {
  return (s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function layout(opts: { preheader: string; body: string }): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><title>${esc(SITE.name)}</title></head>
<body style="margin:0;padding:0;background:#F4F3EF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,Helvetica,Arial,sans-serif;color:${INK};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(opts.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F3EF;padding:32px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border-radius:16px;overflow:hidden;border:1px solid ${LINE};">
<tr><td style="padding:28px 32px 0 32px;">
<a href="${SITE.url}" style="text-decoration:none;color:${INK};font-weight:700;font-size:18px;letter-spacing:-0.02em;">
<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${ACCENT};margin-right:8px;vertical-align:middle;"></span>${esc(SITE.name)}</a>
</td></tr>
<tr><td style="padding:24px 32px 32px 32px;font-size:15px;line-height:1.6;">${opts.body}</td></tr>
<tr><td style="padding:20px 32px;border-top:1px solid ${LINE};font-size:12px;line-height:1.6;color:${MUTED};">
${esc(SITE.name)} · Custom logo can lids · ${esc(SITE.madeIn)}<br>
Questions? Reply to this email or write to <a href="mailto:${esc(SITE.supportEmail)}" style="color:${MUTED};">${esc(SITE.supportEmail)}</a>.
</td></tr>
</table></td></tr></table></body></html>`;
}

function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0;"><tr><td style="border-radius:999px;background:${INK};">
<a href="${esc(href)}" style="display:inline-block;padding:14px 26px;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:15px;">${esc(label)}</a>
</td></tr></table>`;
}

function h1(text: string): string {
  return `<h1 style="margin:0 0 12px 0;font-size:24px;line-height:1.25;letter-spacing:-0.02em;">${esc(text)}</h1>`;
}

function previewImage(order: Order): string {
  const key = order.previewKey ?? (order.logoMimeType !== "image/svg+xml" ? order.logoKey : null);
  if (!key) return "";
  return `<img src="${esc(signedFileUrl(key))}" width="160" height="160" alt="Preview of your logo on the lid"
    style="display:block;width:160px;height:160px;border-radius:12px;border:1px solid ${LINE};background:#F4F3EF;object-fit:contain;margin:20px 0;">`;
}

function summaryTable(order: Order): string {
  const row = (k: string, v: string) =>
    `<tr><td style="padding:6px 0;color:${MUTED};">${esc(k)}</td><td style="padding:6px 0;text-align:right;">${esc(v)}</td></tr>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;border-top:1px solid ${LINE};border-bottom:1px solid ${LINE};margin:8px 0 16px 0;padding:8px 0;">
${row("Order", `#${order.orderNumber}`)}
${row("Quantity", `${order.quantity} lid${order.quantity === 1 ? "" : "s"} × ${money(Math.round(order.subtotalCents / order.quantity))}`)}
${row("Lid color", getColor(order.lidColor)?.name ?? order.lidColor)}
${row("Logo color", getColor(order.logoColor)?.name ?? order.logoColor)}
${row("Subtotal", money(order.subtotalCents))}
${row("Shipping", order.shippingCents === 0 ? "Free" : money(order.shippingCents))}
<tr><td style="padding:8px 0 4px 0;font-weight:700;">Total paid</td><td style="padding:8px 0 4px 0;text-align:right;font-weight:700;">${esc(money(order.totalCents))}</td></tr>
</table>`;
}

function steps(items: [string, string][]): string {
  return items
    .map(
      ([title, text], i) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 14px 0;"><tr>
<td valign="top" style="width:28px;"><div style="width:22px;height:22px;border-radius:50%;background:${INK};color:#fff;font-size:12px;font-weight:700;text-align:center;line-height:22px;">${i + 1}</div></td>
<td style="padding-left:10px;"><strong>${esc(title)}</strong><br><span style="color:${MUTED};">${esc(text)}</span></td></tr></table>`,
    )
    .join("");
}

const firstName = (order: Order) => order.contactName.split(/\s+/)[0] || order.contactName;

export function orderConfirmationEmail(order: Order) {
  const subject = `Order #${order.orderNumber} confirmed — your proof is next`;
  const body = `${h1("Thanks — your order is in.")}
<p style="margin:0;">Hi ${esc(firstName(order))}, we've received your order for <strong>${order.quantity} custom lid${order.quantity === 1 ? "" : "s"}</strong> for ${esc(order.businessName)}. Nothing is printed until you approve your proof.</p>
${previewImage(order)}
${summaryTable(order)}
<h2 style="font-size:16px;margin:24px 0 12px 0;">What happens next</h2>
${steps([
  ["We prepare your digital proof", "Within 1 business day we'll email a proof showing exactly how your logo will be engraved."],
  ["You approve it (or ask for changes)", "One click to approve. Revisions are free until you're happy."],
  ["We print and ship", `Production takes ${TURNAROUND_DAYS.min}–${TURNAROUND_DAYS.max} business days after approval. You'll get tracking by email.`],
])}`;
  const text = `Thanks — your order #${order.orderNumber} is in.

${order.quantity} custom lids for ${order.businessName}. Total paid: ${money(order.totalCents)}.

Next steps:
1. We email your digital proof within 1 business day.
2. You approve it (or ask for changes).
3. We print (${TURNAROUND_DAYS.min}-${TURNAROUND_DAYS.max} business days) and ship with tracking.

Questions? ${SITE.supportEmail}`;
  return { subject, html: layout({ preheader: `Order #${order.orderNumber} — we'll email your proof within 1 business day.`, body }), text };
}

export function proofReadyEmail(order: Order, proofUrl: string) {
  const subject = `Your proof is ready — order #${order.orderNumber}`;
  const body = `${h1("Your proof is ready to review")}
<p style="margin:0;">Hi ${esc(firstName(order))}, here's how your logo will look on your lids. Please check the artwork, colors and placement.</p>
${order.proofMessage ? `<p style="margin:16px 0 0 0;padding:14px 16px;background:#F4F3EF;border-radius:10px;"><strong>Note from our team:</strong><br>${esc(order.proofMessage).replace(/\n/g, "<br>")}</p>` : ""}
${button(proofUrl, "Review & approve proof")}
<p style="margin:0;color:${MUTED};font-size:13px;">We won't print anything until you approve. Once approved, custom orders can't be refunded — so take a careful look.</p>`;
  const text = `Your proof for order #${order.orderNumber} is ready.
${order.proofMessage ? `\nNote from our team: ${order.proofMessage}\n` : ""}
Review and approve it here: ${proofUrl}

We won't print anything until you approve.`;
  return { subject, html: layout({ preheader: "Review your logo proof — one click to approve.", body }), text };
}

export function statusUpdateEmail(order: Order) {
  const proofUrl = `${SITE.url}/proof/${order.proofToken}`;
  let title = "";
  let para = "";
  let extra = "";
  switch (order.status) {
    case "APPROVED":
      title = "Proof approved — you're in the print queue";
      para = `Thanks for approving your proof. Your ${order.quantity} lids are queued for production, which takes ${TURNAROUND_DAYS.min}–${TURNAROUND_DAYS.max} business days.`;
      break;
    case "PRINTING":
      title = "Your lids are printing";
      para = `Good news — your ${order.quantity} lids for ${order.businessName} are on our printers right now. We'll email tracking as soon as they ship.`;
      break;
    case "SHIPPED": {
      title = "Your lids have shipped";
      para = `Your ${order.quantity} custom lids are on their way to ${order.shipCity ?? "you"}.`;
      const url = trackingUrl(order.carrier, order.trackingNumber);
      if (order.trackingNumber) {
        extra =
          `<p style="margin:16px 0 0 0;"><strong>${esc(order.carrier ?? "Tracking")}:</strong> ${esc(order.trackingNumber)}</p>` +
          (url ? button(url, "Track your package") : "");
      }
      extra += `<p style="margin:16px 0 0 0;color:${MUTED};font-size:13px;">Care tip: hand-wash only in warm, soapy water. Lids are not dishwasher-safe.</p>`;
      break;
    }
    case "CANCELLED":
      title = "Your order was cancelled";
      para = "Your order has been cancelled. If you have any questions, just reply to this email.";
      break;
    case "PROOF_SENT":
      return proofReadyEmail(order, proofUrl);
    default:
      title = "Your order was updated";
      para = "There's an update on your order.";
  }
  const subject = `${title} — order #${order.orderNumber}`;
  const body = `${h1(title)}<p style="margin:0;">Hi ${esc(firstName(order))}, ${esc(para)}</p>${extra}`;
  const text = `${title}\n\n${para}${order.trackingNumber ? `\n\nTracking: ${order.carrier ?? ""} ${order.trackingNumber}` : ""}`;
  return { subject, html: layout({ preheader: title, body }), text };
}

export function adminNewOrderEmail(order: Order) {
  const url = `${SITE.url}/admin/orders/${order.id}`;
  const subject = `New order #${order.orderNumber} — ${order.businessName} (${order.quantity} lids)`;
  const body = `${h1("New paid order")}
<p style="margin:0;"><strong>${esc(order.businessName)}</strong> · ${esc(order.contactName)} · ${esc(order.email)}</p>
${previewImage(order)}${summaryTable(order)}
${order.notes ? `<p><strong>Notes:</strong> ${esc(order.notes)}</p>` : ""}
${button(url, "Open in admin")}`;
  return { subject, html: layout({ preheader: subject, body }), text: `${subject}\n${url}` };
}

export function adminProofResponseEmail(order: Order, approved: boolean) {
  const url = `${SITE.url}/admin/orders/${order.id}`;
  const subject = approved
    ? `Proof approved — order #${order.orderNumber} is ready to print`
    : `Changes requested — order #${order.orderNumber}`;
  const body = `${h1(approved ? "Proof approved" : "Customer requested changes")}
<p style="margin:0;">${esc(order.businessName)} (${esc(order.email)})</p>
${!approved && order.changeRequest ? `<p style="padding:14px 16px;background:#F4F3EF;border-radius:10px;">${esc(order.changeRequest).replace(/\n/g, "<br>")}</p>` : ""}
${button(url, "Open in admin")}`;
  return { subject, html: layout({ preheader: subject, body }), text: `${subject}\n${url}` };
}

export function adminContactEmail(m: { name: string; email: string; company?: string; topic?: string; message: string }) {
  const subject = `Contact form: ${m.name}${m.company ? ` (${m.company})` : ""}`;
  const body = `${h1("New message")}
<p style="margin:0 0 12px 0;"><strong>${esc(m.name)}</strong> · <a href="mailto:${esc(m.email)}">${esc(m.email)}</a>${m.company ? ` · ${esc(m.company)}` : ""}${m.topic ? ` · ${esc(m.topic)}` : ""}</p>
<p style="padding:14px 16px;background:#F4F3EF;border-radius:10px;">${esc(m.message).replace(/\n/g, "<br>")}</p>`;
  return { subject, html: layout({ preheader: subject, body }), text: `${subject}\n\n${m.message}` };
}
