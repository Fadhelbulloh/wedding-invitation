import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  loadHousehold,
  readNotes,
  resolveNote,
  countAffected,
} from "./households.ts";

test("legacy links remain readable; note selection never destroys the personal draft", async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), "letter-"));
  const prev = process.env.DATA_DIR;
  process.env.DATA_DIR = dir;
  t.after(async () => {
    if (prev === undefined) delete process.env.DATA_DIR;
    else process.env.DATA_DIR = prev;
    await rm(dir, { recursive: true });
  });
  const legacy = JSON.stringify({ abc: "Budi", def: "Sari" });
  await writeFile(path.join(dir, "guests.json"), legacy);
  const h = await loadHousehold("abc");
  assert.ok(h);
  assert.deepEqual(h.members, [{ id: "member-1", name: "Budi" }]);
  assert.equal(await loadHousehold("missing"), null);
  assert.equal(await loadHousehold("constructor"), null);
  assert.equal(await readFile(path.join(dir, "guests.json"), "utf8"), legacy);
  const notes = {
    ...(await readNotes()),
    general: "general",
    categories: { family: "family" },
  };
  const custom = {
    ...h,
    category: "family",
    personalNote: "custom",
    noteMode: "personal" as const,
  };
  assert.equal(resolveNote(custom, notes), "custom");
  assert.equal(
    resolveNote({ ...custom, noteMode: "default" }, notes),
    "family",
  );
  assert.equal(
    resolveNote({ ...custom, noteMode: "default", category: "other" }, notes),
    "general",
  );
  assert.equal(custom.personalNote, "custom");
  assert.equal(
    countAffected(
      "family",
      [custom, { ...custom, noteMode: "default" }, h],
      notes,
    ),
    1,
  );
  assert.equal(
    countAffected(null, [custom, { ...custom, noteMode: "default" }, h], notes),
    1,
  );
});
