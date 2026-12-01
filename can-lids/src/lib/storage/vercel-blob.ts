import "server-only";
import { del, get, list, put } from "@vercel/blob";
import type { StorageDriver } from "./types";

/**
 * Vercel Blob storage (STORAGE_DRIVER=vercel-blob). Uses a PRIVATE store and
 * BLOB_READ_WRITE_TOKEN (set automatically when the store is connected to the
 * Vercel project). Browsers upload directly via /api/uploads/blob.
 */
export function createVercelBlobDriver(): StorageDriver {
  const access = "private" as const;

  const fetchBlob = async (key: string) => {
    try {
      return await get(key, { access, useCache: false });
    } catch (err) {
      if ((err as Error)?.name === "BlobNotFoundError") return null;
      throw err;
    }
  };

  const readStream = async (stream: ReadableStream<Uint8Array>, max = Infinity) => {
    const chunks: Uint8Array[] = [];
    let total = 0;
    const reader = stream.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      total += value.byteLength;
      if (total >= max) {
        await reader.cancel();
        break;
      }
    }
    const out = new Uint8Array(total);
    let o = 0;
    for (const c of chunks) {
      out.set(c, o);
      o += c.byteLength;
    }
    return out;
  };

  return {
    name: "vercel-blob",
    async put(key, data, contentType) {
      await put(key, Buffer.from(data), { access, contentType, addRandomSuffix: false, allowOverwrite: true });
    },
    async get(key) {
      const res = await fetchBlob(key);
      if (!res || res.statusCode !== 200) return null;
      return { body: res.stream, size: res.blob.size, contentType: res.blob.contentType };
    },
    async head(key, bytes) {
      const res = await fetchBlob(key);
      if (!res || res.statusCode !== 200) return null;
      const firstBytes = (await readStream(res.stream, bytes)).subarray(0, bytes);
      return { size: res.blob.size, firstBytes };
    },
    async readAll(key) {
      const res = await fetchBlob(key);
      if (!res || res.statusCode !== 200) return null;
      return readStream(res.stream);
    },
    async delete(key) {
      await del(key).catch(() => {});
    },
    async list(prefix) {
      const res = await list({ prefix, limit: 500 });
      return res.blobs.map((b) => b.pathname);
    },
    async createUploadTarget({ key, contentType }) {
      return { kind: "vercel-blob", pathname: key, handleUploadUrl: "/api/uploads/blob", contentType };
    },
  };
}
