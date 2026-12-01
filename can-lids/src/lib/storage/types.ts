export interface StoredObject {
  body: ReadableStream<Uint8Array>;
  size: number;
  contentType?: string;
}

/** How the browser should upload a file directly to storage. */
export type UploadTarget =
  | { kind: "put"; url: string; method: "PUT"; headers: Record<string, string> }
  | { kind: "vercel-blob"; pathname: string; handleUploadUrl: string; contentType: string };

export interface StorageDriver {
  readonly name: "local" | "s3" | "vercel-blob";
  /** Write a whole buffer (used for small server-generated files). */
  put(key: string, data: Uint8Array, contentType: string): Promise<void>;
  /** Read an object, or null if it doesn't exist. */
  get(key: string): Promise<StoredObject | null>;
  /** Read the first `bytes` bytes (for file-type sniffing). */
  head(key: string, bytes: number): Promise<{ size: number; firstBytes: Uint8Array } | null>;
  /** Read an entire object into memory (only for small, size-checked objects). */
  readAll(key: string): Promise<Uint8Array | null>;
  delete(key: string): Promise<void>;
  /** Keys under a prefix (used by the dev email outbox). */
  list(prefix: string): Promise<string[]>;
  /** Where the browser should upload a file directly. */
  createUploadTarget(opts: { key: string; uploadId: string; contentType: string }): Promise<UploadTarget>;
}
