import { promises as fs } from "node:fs";
import path from "node:path";

export const MAX_MUSIC_BYTES = 10_000_000;

const file = () =>
  path.join(process.env.DATA_DIR ?? path.join(process.cwd(), "data"), "music.mp3");
// MP3 starts with an ID3 tag or an MPEG audio frame sync.
export const isMp3 = (b: Uint8Array) =>
  (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33) ||
  (b[0] === 0xff && (b[1] & 0xe0) === 0xe0);

export async function saveMusic(bytes: Uint8Array) {
  if (bytes.length > MAX_MUSIC_BYTES) throw new Error("too_large");
  if (!isMp3(bytes)) throw new Error("invalid_audio");
  await fs.mkdir(path.dirname(file()), { recursive: true });
  await fs.writeFile(file() + ".tmp", bytes);
  await fs.rename(file() + ".tmp", file());
}
export async function readMusic() {
  return fs.readFile(file()).catch((err) => {
    if (err.code === "ENOENT") return null;
    throw err;
  });
}
// token: the invitation whose guests may load the song; omit for admin (cookie-authorised).
export async function musicUrl(token?: string) {
  const stat = await fs.stat(file()).catch(() => null);
  return stat
    ? `/music?v=${stat.mtimeMs}` +
        (token === undefined ? "" : `&t=${encodeURIComponent(token)}`)
    : null;
}
// Parses a single "bytes=a-b" range; null means unsatisfiable.
export function byteRange(header: string | null, size: number) {
  if (!header) return { start: 0, end: size - 1, partial: false };
  const m = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!m || (!m[1] && !m[2])) return null;
  const start = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
  const end = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  return start > end || start >= size ? null : { start, end, partial: true };
}
