import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { contactSchema, fieldErrors } from "@/lib/validation";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { sendEmail } from "@/lib/email/send";
import { adminContactEmail } from "@/lib/email/templates";
import { adminEmail } from "@/lib/env";

export async function POST(request: Request) {
  const rl = rateLimit(`contact:${clientIp(request.headers)}`, 5, 60 * 60 * 1000);
  if (!rl.ok) return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 });

  const parsed = contactSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please fix the highlighted fields.", fields: fieldErrors(parsed.error) }, { status: 400 });
  }
  const { website, ...m } = parsed.data;
  if (website) return NextResponse.json({ ok: true }); // honeypot: pretend success

  await db.contactMessage.create({ data: m });
  const to = adminEmail();
  if (to) await sendEmail({ to, ...adminContactEmail(m), replyTo: m.email });
  return NextResponse.json({ ok: true });
}
