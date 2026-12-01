import { storage } from "@/lib/storage";
import { verifyFileSignature } from "@/lib/signing";
import { isAdmin } from "@/lib/admin-auth";
import { sniffImageType } from "@/lib/file-types";

/**
 * Serves stored files (logos, previews, proofs). Access requires either a valid
 * signed URL (?exp=&sig=) or an admin session. Add ?download=1 to download.
 */
export async function GET(request: Request, ctx: { params: Promise<{ key: string[] }> }) {
  const { key: parts } = await ctx.params;
  const key = parts.map(decodeURIComponent).join("/");
  if (!/^(logos|previews|proofs)\/[A-Za-z0-9/_.-]+$/.test(key) || key.includes("..")) {
    return new Response("Not found", { status: 404 });
  }
  const url = new URL(request.url);
  const allowed =
    verifyFileSignature(key, url.searchParams.get("exp"), url.searchParams.get("sig")) || (await isAdmin());
  if (!allowed) return new Response("Not found", { status: 404 });

  const store = storage();
  const head = await store.head(key, 1024);
  if (!head) return new Response("Not found", { status: 404 });
  const type = sniffImageType(head.firstBytes) ?? "application/octet-stream";
  const obj = await store.get(key);
  if (!obj) return new Response("Not found", { status: 404 });

  const fileName = key.split("/").pop() ?? "file";
  const headers = new Headers({
    "Content-Type": type,
    "Content-Length": String(obj.size || head.size),
    "Cache-Control": "private, max-age=3600",
    "X-Content-Type-Options": "nosniff",
    // Neutralise anything active inside an SVG.
    "Content-Security-Policy": "default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox",
    "Content-Disposition": `${url.searchParams.get("download") ? "attachment" : "inline"}; filename="${fileName}"`,
  });
  return new Response(obj.body, { headers });
}
