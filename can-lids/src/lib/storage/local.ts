import "server-only";
import { createReadStream } from "node:fs";
import { mkdir, open, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join, resolve, sep } from "node:path";
import { Readable } from "node:stream";
import type { StorageDriver } from "./types";

/** Stores files on disk under LOCAL_STORAGE_DIR (default ./storage). Not public. */
export function createLocalDriver(): StorageDriver {
  const base = resolve(/* turbopackIgnore: true */ process.env.LOCAL_STORAGE_DIR || "./storage");

  const pathFor = (key: string) => {
    const p = resolve(/* turbopackIgnore: true */ join(base, key));
    if (!p.startsWith(base + sep)) throw new Error("Invalid storage key");
    return p;
  };

  return {
    name: "local",
    async put(key, data) {
      const p = pathFor(key);
      await mkdir(dirname(p), { recursive: true });
      await writeFile(p, data);
    },
    async get(key) {
      const p = pathFor(key);
      try {
        const s = await stat(p);
        const body = Readable.toWeb(createReadStream(p)) as ReadableStream<Uint8Array>;
        return { body, size: s.size };
      } catch {
        return null;
      }
    },
    async head(key, bytes) {
      const p = pathFor(key);
      try {
        const fh = await open(p, "r");
        try {
          const s = await fh.stat();
          const buf = Buffer.alloc(Math.min(bytes, s.size));
          await fh.read(buf, 0, buf.length, 0);
          return { size: s.size, firstBytes: new Uint8Array(buf) };
        } finally {
          await fh.close();
        }
      } catch {
        return null;
      }
    },
    async readAll(key) {
      try {
        return new Uint8Array(await readFile(pathFor(key)));
      } catch {
        return null;
      }
    },
    async delete(key) {
      await rm(pathFor(key), { force: true });
    },
    async list(prefix) {
      const dir = prefix.replace(/\/$/, "");
      const names = await readdir(pathFor(`${dir}/.`).replace(/\/\.$/, "")).catch(() => [] as string[]);
      return names.map((n) => `${dir}/${n}`);
    },
    async createUploadTarget({ uploadId, contentType }) {
      // The browser PUTs to our own route, which streams the body to disk.
      return { kind: "put", url: `/api/uploads/${uploadId}`, method: "PUT", headers: { "Content-Type": contentType } };
    },
  };
}

/** Absolute path for a key — used by the local upload route to stream to disk. */
export function localPathFor(key: string): string {
  const base = resolve(/* turbopackIgnore: true */ process.env.LOCAL_STORAGE_DIR || "./storage");
  const p = resolve(/* turbopackIgnore: true */ join(base, key));
  if (!p.startsWith(base + sep)) throw new Error("Invalid storage key");
  return p;
}
