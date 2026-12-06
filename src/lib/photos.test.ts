import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { listPhotos, readPhoto, savePhoto } from "./photos.ts";

const jpeg = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);
async function freshDir() {
  return (process.env.DATA_DIR = await mkdtemp(path.join(tmpdir(), "photo-")));
}

test("photos: save, read, list with token", async () => {
  await freshDir();
  assert.equal(await readPhoto("gapura"), null);
  assert.deepEqual(await listPhotos("abc"), {});
  await savePhoto("gapura", jpeg);
  const got = await readPhoto("gapura");
  assert.deepEqual(new Uint8Array(got!.bytes), jpeg);
  assert.equal(got!.type, "image/jpeg");
  const list = await listPhotos("a b");
  assert.deepEqual(Object.keys(list), ["gapura"]);
  assert.match(list.gapura!, /^\/photo\/gapura\?v=[\d.]+&t=a%20b$/);
  assert.match((await listPhotos()).gapura!, /^\/photo\/gapura\?v=[\d.]+$/);
  await new Promise((r) => setTimeout(r, 15));
  await savePhoto("gapura", jpeg);
  assert.notEqual((await listPhotos("a b")).gapura, list.gapura);
});

test("photos: png and webp are recognised", async () => {
  await freshDir();
  await savePhoto("couple-6", jpeg);
  assert.deepEqual(Object.keys(await listPhotos()), ["couple-6"]);
  await savePhoto("teras", Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  await savePhoto("meja", new TextEncoder().encode("RIFF0000WEBPVP8 "));
  assert.equal((await readPhoto("teras"))!.type, "image/png");
  assert.equal((await readPhoto("meja"))!.type, "image/webp");
});

test("photos: rejects bad slot, non-image and oversize", async () => {
  const dir = await freshDir();
  await assert.rejects(savePhoto("../guests", jpeg), /invalid_slot/);
  await assert.rejects(savePhoto("couple-7", jpeg), /invalid_slot/);
  assert.equal(await readPhoto("../guests.json"), null);
  await assert.rejects(savePhoto("gapura", new TextEncoder().encode("<svg onload=alert(1)>")), /invalid_image/);
  const big = new Uint8Array(1_000_001);
  big.set(jpeg);
  await assert.rejects(savePhoto("gapura", big), /too_large/);
  assert.deepEqual(await readdir(dir), []);
});
