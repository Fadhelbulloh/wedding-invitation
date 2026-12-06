import { promises as fs } from "node:fs";
import path from "node:path";

export const PHOTO_SLOTS = [
  "gapura",
  "teras",
  "meja",
  "couple-1",
  "couple-2",
  "couple-3",
] as const;
export type PhotoSlot = (typeof PHOTO_SLOTS)[number];
export type PhotoUrls = Partial<Record<PhotoSlot, string>>;
export const MAX_PHOTO_BYTES = 1_000_000;

function dir() {
  return path.join(process.env.DATA_DIR ?? path.join(process.cwd(), "data"), "photos");
}
function isSlot(slot: string): slot is PhotoSlot {
  return (PHOTO_SLOTS as readonly string[]).includes(slot);
}
function sniff(b: Uint8Array) {
  const head = (s: number, sig: number[]) => sig.every((v, i) => b[s + i] === v);
  if (head(0, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (head(0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (head(0, [0x52, 0x49, 0x46, 0x46]) && head(8, [0x57, 0x45, 0x42, 0x50])) return "image/webp";
  return null;
}

export async function savePhoto(slot: string, bytes: Uint8Array): Promise<void> {
  if (!isSlot(slot)) throw new Error("invalid_slot");
  if (bytes.length > MAX_PHOTO_BYTES) throw new Error("too_large");
  if (!sniff(bytes)) throw new Error("invalid_image");
  await fs.mkdir(dir(), { recursive: true });
  const tmp = path.join(dir(), `${slot}.tmp`);
  await fs.writeFile(tmp, bytes);
  await fs.rename(tmp, path.join(dir(), slot));
}

export async function readPhoto(slot: string) {
  if (!isSlot(slot)) return null;
  try {
    const bytes = await fs.readFile(path.join(dir(), slot));
    const type = sniff(bytes);
    return type ? { bytes, type } : null;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw err;
  }
}

// token: the invitation whose guests may load these photos; omit for admin (cookie-authorised).
export async function listPhotos(token?: string): Promise<PhotoUrls> {
  const out: PhotoUrls = {};
  for (const slot of PHOTO_SLOTS) {
    const stat = await fs.stat(path.join(dir(), slot)).catch(() => null);
    if (stat)
      out[slot] =
        `/photo/${slot}?v=${stat.mtimeMs}` +
        (token === undefined ? "" : `&t=${encodeURIComponent(token)}`);
  }
  return out;
}
