/**
 * File storage abstraction (docs/security.md §16).
 *
 * Files are never stored in PostgreSQL and never use user-supplied names as
 * storage paths — the provider generates a random storage key per file.
 *
 * - LocalDiskStorageProvider: development fallback, writes to `.data/uploads`.
 *   Configure STORAGE_* env vars and wire an S3/R2/Supabase provider here for
 *   production (the interface is the contract).
 */

import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { getFileExtension } from "@/lib/validation/project-request";

export interface StoredFile {
  fileName: string;
  storageKey: string;
  fileType: string;
  fileSize: number;
}

export interface StorageService {
  save(leadId: string, file: File): Promise<StoredFile>;
}

class LocalDiskStorageProvider implements StorageService {
  private readonly root =
    process.env.CTRLPASS_DATA_DIR ?? path.join(process.cwd(), ".data");

  async save(leadId: string, file: File): Promise<StoredFile> {
    const ext = getFileExtension(file.name) || "bin";
    const key = `${leadId}/${randomUUID()}.${ext}`;
    const absolute = path.join(this.root, "uploads", key);

    await fs.mkdir(path.dirname(absolute), { recursive: true });
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(absolute, buffer);

    return {
      fileName: path.basename(file.name).slice(0, 180),
      storageKey: key,
      fileType: file.type || "application/octet-stream",
      fileSize: file.size,
    };
  }
}

export function getStorageService(): StorageService {
  // Production: if STORAGE_* env vars are present you would return an
  // S3/R2 provider here. Until one is wired, fall back to local disk.
  return new LocalDiskStorageProvider();
}
