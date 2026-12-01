import { NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { db } from "@/lib/db";
import { SITE } from "@/config/site";

/**
 * Issues short-lived client-upload tokens for Vercel Blob. A token is only
 * granted for an upload reserved via POST /api/uploads, for exactly that
 * pathname, content type and the 10 MB limit.
 */
export async function POST(request: Request) {
  if (process.env.STORAGE_DRIVER !== "vercel-blob") return NextResponse.json({ error: "Not available" }, { status: 404 });
  const body = (await request.json().catch(() => null)) as HandleUploadBody | null;
  if (!body) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const upload = clientPayload ? await db.upload.findUnique({ where: { id: clientPayload } }) : null;
        if (!upload || upload.key !== pathname || upload.verified || upload.orderId || upload.expiresAt < new Date()) {
          throw new Error("Upload not found or expired.");
        }
        return {
          allowedContentTypes: [upload.mimeType],
          maximumSizeInBytes: SITE.maxLogoBytes,
          addRandomSuffix: false,
          allowOverwrite: false,
          validUntil: Date.now() + 10 * 60 * 1000,
        };
      },
    });
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message || "Upload failed." }, { status: 400 });
  }
}
