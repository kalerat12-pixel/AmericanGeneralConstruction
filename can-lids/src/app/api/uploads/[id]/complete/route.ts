import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { storage } from "@/lib/storage";
import { sniffImageType, svgIsSafe } from "@/lib/file-types";
import { SITE } from "@/config/site";

/** Step 3: verify the stored file really is a PNG/JPG/safe SVG under 10 MB. */
export async function POST(_request: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const upload = await db.upload.findUnique({ where: { id } });
  if (!upload || upload.orderId || upload.expiresAt < new Date()) {
    return NextResponse.json({ error: "Upload not found or expired." }, { status: 404 });
  }
  if (upload.verified) return NextResponse.json({ ok: true, mimeType: upload.mimeType });

  const store = storage();
  const fail = async (error: string, status = 400) => {
    await store.delete(upload.key).catch(() => {});
    await db.upload.delete({ where: { id } }).catch(() => {});
    return NextResponse.json({ error }, { status });
  };

  const head = await store.head(upload.key, 1024);
  if (!head) return NextResponse.json({ error: "We didn't receive the file. Please try again." }, { status: 400 });
  if (head.size > SITE.maxLogoBytes) return fail("That file is larger than 10 MB.", 413);
  if (head.size === 0) return fail("That file is empty.");

  const actual = sniffImageType(head.firstBytes);
  if (!actual) return fail("That doesn't look like a PNG, JPG or SVG image.");

  if (actual === "image/svg+xml") {
    const bytes = await store.readAll(upload.key);
    if (!bytes) return fail("Upload failed. Please try again.");
    const check = svgIsSafe(new TextDecoder().decode(bytes));
    if (!check.ok) return fail(check.reason);
  }

  await db.upload.update({ where: { id }, data: { verified: true, mimeType: actual, size: head.size } });
  return NextResponse.json({ ok: true, mimeType: actual });
}
