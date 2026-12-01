import "server-only";
import { SITE } from "@/config/site";
import { storage } from "@/lib/storage";

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

/**
 * Sends through Resend (https://resend.com) when RESEND_API_KEY is set.
 * Otherwise the email is saved to the storage "outbox/" folder so you can preview it at
 * /admin/outbox during development. Email failures never break an order.
 */
export async function sendEmail(msg: EmailMessage): Promise<{ ok: boolean; id?: string }> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || `${SITE.name} <onboarding@resend.dev>`;

  if (!key) {
    try {
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      const slug = msg.subject.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60);
      const meta = `<!-- to: ${msg.to.replace(/--/g, "")} | from: ${from.replace(/--/g, "")} -->\n`;
      await storage().put(`outbox/${stamp}-${slug}.html`, new TextEncoder().encode(meta + msg.html), "text/html");
      console.info(`[email:dev] "${msg.subject}" -> ${msg.to} (saved to outbox)`);
      return { ok: true };
    } catch (err) {
      console.error("[email:dev] failed to write outbox", err);
      return { ok: false };
    }
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [msg.to],
        subject: msg.subject,
        html: msg.html,
        text: msg.text,
        reply_to: msg.replyTo ?? process.env.EMAIL_REPLY_TO ?? undefined,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("[email] Resend error", res.status, await res.text().catch(() => ""));
      return { ok: false };
    }
    const data = (await res.json()) as { id?: string };
    return { ok: true, id: data.id };
  } catch (err) {
    console.error("[email] send failed", err);
    return { ok: false };
  }
}
