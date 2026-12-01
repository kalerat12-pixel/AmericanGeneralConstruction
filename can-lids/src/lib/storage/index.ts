import "server-only";
import { createLocalDriver } from "./local";
import { createS3Driver } from "./s3";
import { createVercelBlobDriver } from "./vercel-blob";
import type { StorageDriver } from "./types";

let driver: StorageDriver | undefined;

/** STORAGE_DRIVER=local (default), s3 or vercel-blob. */
export function storage(): StorageDriver {
  if (!driver) {
    const name = process.env.STORAGE_DRIVER;
    driver = name === "s3" ? createS3Driver() : name === "vercel-blob" ? createVercelBlobDriver() : createLocalDriver();
  }
  return driver;
}

export type { StorageDriver, UploadTarget } from "./types";
