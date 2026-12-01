import "server-only";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { StorageDriver } from "./types";

/**
 * S3-compatible storage (AWS S3, Cloudflare R2, Backblaze B2, MinIO, ...).
 * Keep the bucket PRIVATE — files are only ever served through signed routes.
 * The bucket needs a CORS rule allowing PUT from your site's origin.
 */
export function createS3Driver(): StorageDriver {
  const bucket = required("S3_BUCKET");
  const client = new S3Client({
    region: process.env.S3_REGION || "auto",
    endpoint: process.env.S3_ENDPOINT || undefined,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
    credentials: {
      accessKeyId: required("S3_ACCESS_KEY_ID"),
      secretAccessKey: required("S3_SECRET_ACCESS_KEY"),
    },
  });

  const getRange = async (key: string, range?: string) => {
    try {
      return await client.send(new GetObjectCommand({ Bucket: bucket, Key: key, Range: range }));
    } catch (err: unknown) {
      const e = err as { name?: string; $metadata?: { httpStatusCode?: number } };
      if (e?.name === "NoSuchKey" || e?.$metadata?.httpStatusCode === 404) return null;
      throw err;
    }
  };

  return {
    name: "s3",
    async put(key, data, contentType) {
      await client.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: data, ContentType: contentType }));
    },
    async get(key) {
      const res = await getRange(key);
      if (!res?.Body) return null;
      return {
        body: res.Body.transformToWebStream() as ReadableStream<Uint8Array>,
        size: res.ContentLength ?? 0,
        contentType: res.ContentType,
      };
    },
    async head(key, bytes) {
      const res = await getRange(key, `bytes=0-${bytes - 1}`);
      if (!res?.Body) return null;
      const firstBytes = await res.Body.transformToByteArray();
      // ContentRange looks like "bytes 0-15/123456"
      const total = Number(res.ContentRange?.split("/")[1] ?? res.ContentLength ?? 0);
      return { size: total, firstBytes };
    },
    async readAll(key) {
      const res = await getRange(key);
      if (!res?.Body) return null;
      return res.Body.transformToByteArray();
    },
    async delete(key) {
      await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    },
    async list(prefix) {
      const res = await client.send(new ListObjectsV2Command({ Bucket: bucket, Prefix: prefix, MaxKeys: 500 }));
      return (res.Contents ?? []).map((o) => o.Key!).filter(Boolean);
    },
    async createUploadTarget({ key, contentType }) {
      const url = await getSignedUrl(
        client,
        new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: contentType }),
        { expiresIn: 15 * 60 },
      );
      return { kind: "put", url, method: "PUT", headers: { "Content-Type": contentType } };
    },
  };
}

function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`${name} is required when STORAGE_DRIVER=s3`);
  return v;
}
