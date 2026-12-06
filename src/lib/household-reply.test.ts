import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { saveHouseholdReply, readHouseholdReply } from "./household-reply.ts";

test("whole-household updates preserve unanswered guests and isolate private notes", async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), "reply-"));
  const prev = process.env.DATA_DIR;
  process.env.DATA_DIR = dir;
  t.after(async () => {
    if (prev === undefined) delete process.env.DATA_DIR;
    else process.env.DATA_DIR = prev;
    await rm(dir, { recursive: true });
  });
  await writeFile(
    path.join(dir, "guests.json"),
    JSON.stringify({
      one: {
        members: [
          { id: "a", name: "A" },
          { id: "b", name: "B" },
        ],
      },
      two: "Someone else",
    }),
  );
  const r = {
    answers: { a: "attend", b: "unanswered" },
    plusOneName: null,
    message: "private",
  };
  await saveHouseholdReply("one", r);
  await saveHouseholdReply("one", r);
  for (const bad of [
    { plusOneName: "Third guest" },
    { plusOneName: ["C", "D"] },
    { answers: { a: "attend", c: "decline" } },
    { answers: { a: "maybe", b: "attend" } },
    { answers: { a: "attend" } },
    { message: "x".repeat(1001) },
  ])
    await assert.rejects(saveHouseholdReply("one", { ...r, ...bad }));
  await assert.rejects(saveHouseholdReply("missing", r));
  assert.deepEqual(await readHouseholdReply("one"), r);
  assert.equal(await readHouseholdReply("two"), null);
  for (const name of ["C", "D", null]) {
    await saveHouseholdReply("two", { ...r, answers: { "member-1": "attend" }, plusOneName: name });
    assert.equal((await readHouseholdReply("two"))?.plusOneName, name);
  }
});
