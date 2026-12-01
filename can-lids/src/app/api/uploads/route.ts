import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { storage } from "@/lib/storage";
import { createUploadSchema } from "@/lib/validation";
import { LOGO_EXTENSIONS, type LogoMime } from "@/lib/file-types";
import { newToken } from "@/lib/orders";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { SITE } from "@/config/site";

/** Step 1 of a logo upload: reserve a storage key and get an upload URL. */
export async function POST(request: Request) {
  const rl = rateLimit(`upload:${clientIp(request.headers)}`, 30, 60 * 60 * 1000);
  if (!rl.ok) return NextResponse.json({ error: "Too many uploads. Please try again later." }, { status: 429 });

  const parsed = createUploadSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid file." }, { status: 400 });
  }
  const { fileName, contentType, size } = parsed.data;
  if (size > SITE.maxLogoBytes) {
    return NextResponse.json({ error: "That file is larger than 10 MB." }, { status: 413 });
  }

  const id = newToken(24);
  const now = new Date();
  const key = `logos/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${id}.${LOGO_EXTENSIONS[contentType as LogoMime]}`;
  await db.upload.create({
    data: { id, key, fileName, mimeType: contentType, size, expiresAt: new Date(Date.now() + 24 * 3600 * 1000) },
  });
  const target = await storage().createUploadTarget({ key, uploadId: id, contentType });
  return NextResponse.json({ uploadId: id, target });
}
