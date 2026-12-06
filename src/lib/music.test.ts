import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { byteRange, musicUrl, readMusic, saveMusic } from "./music.ts";

test("music: only MP3 is stored, and the URL carries the invitation token", async () => {
  const dir = await mkdtemp(path.join(tmpdir(), "music-"));
  process.env.DATA_DIR = dir;
  try {
    assert.equal(await musicUrl("abc"), null);
    assert.equal(await readMusic(), null);
    await assert.rejects(saveMusic(new TextEncoder().encode("{}")), /invalid_audio/);
    const mp3 = Uint8Array.from([0x49, 0x44, 0x33, 4, 0, 0]);
    await saveMusic(mp3);
    assert.deepEqual(new Uint8Array((await readMusic())!), mp3);
    assert.match((await musicUrl("a b"))!, /^\/music\?v=[\d.]+&t=a%20b$/);
    assert.match((await musicUrl())!, /^\/music\?v=[\d.]+$/);
  } finally {
    await rm(dir, { recursive: true });
  }
});
test("music: byte ranges", () => {
  assert.deepEqual(byteRange(null, 10), { start: 0, end: 9, partial: false });
  assert.deepEqual(byteRange("bytes=0-1", 10), { start: 0, end: 1, partial: true });
  assert.deepEqual(byteRange("bytes=4-", 10), { start: 4, end: 9, partial: true });
  assert.deepEqual(byteRange("bytes=-3", 10), { start: 7, end: 9, partial: true });
  assert.deepEqual(byteRange("bytes=2-99", 10), { start: 2, end: 9, partial: true });
  assert.equal(byteRange("bytes=10-", 10), null);
  assert.equal(byteRange("bytes=5-2", 10), null);
  assert.equal(byteRange("lines=1-2", 10), null);
});
