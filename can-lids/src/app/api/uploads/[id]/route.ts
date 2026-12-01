import { NextResponse } from "next/server";
import { createWriteStream } from "node:fs";
import { mkdir, rename, rm } from "node:fs/promises";
import { dirname } from "node:path";
import { db } from "@/lib/db";
import { localPathFor } from "@/lib/storage/local";
import { SITE } from "@/config/site";

/**
 * Step 2 (local storage only): the browser PUTs the raw file here and we
 * stream it to disk, enforcing the 10 MB limit as bytes arrive.
 * With STORAGE_DRIVER=s3 the browser uploads straight to the bucket instead.
 */
export async function PUT(request: Request, ctx: { params: Promise<{ id: string }> }) {
  if (process.env.STORAGE_DRIVER === "s3") {
    return NextResponse.json({ error: "Not available" }, { status: 404 });
  }
  const { id } = await ctx.params;
  const upload = await db.upload.findUnique({ where: { id } });
  if (!upload || upload.verified || upload.orderId || upload.expiresAt < new Date()) {
    return NextResponse.json({ error: "Upload not found or expired." }, { status: 404 });
  }
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > SITE.maxLogoBytes) {
    return NextResponse.json({ error: "That file is larger than 10 MB." }, { status: 413 });
  }
  if (!request.body) return NextResponse.json({ error: "Empty upload." }, { status: 400 });

  const finalPath = localPathFor(upload.key);
  const tmpPath = `${finalPath}.part`;
  await mkdir(dirname(finalPath), { recursive: true });
  const out = createWriteStream(tmpPath);
  let total = 0;
  try {
    const reader = request.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > SITE.maxLogoBytes) {
        await reader.cancel();
        throw new Error("too_large");
      }
      if (!out.write(value)) await new Promise<void>((r) => out.once("drain", () => r()));
    }
    await new Promise<void>((resolve, reject) => out.end((err?: Error | null) => (err ? reject(err) : resolve())));
    await rename(tmpPath, finalPath);
  } catch (err) {
    out.destroy();
    await rm(tmpPath, { force: true });
    if ((err as Error).message === "too_large") {
      return NextResponse.json({ error: "That file is larger than 10 MB." }, { status: 413 });
    }
    console.error("[upload] failed", err);
    return NextResponse.json({ error: "Upload failed. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, size: total });
}
