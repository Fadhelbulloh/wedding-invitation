import { test } from "node:test";
import assert from "node:assert/strict";
import { envelopeCards, validEnvelope } from "./letter.ts";

const base = { general: "", categories: {} };
const slots = (n: Parameters<typeof envelopeCards>[0]) =>
  envelopeCards(n).map((c) => c.slot);

test("envelope: defaults when nothing is stored", () => {
  assert.deepEqual(slots(base), ["gapura", "teras", "meja"]);
  assert.equal(envelopeCards(base)[0].caption, "Masuk lewat gapura ini");
});
test("envelope: stored order and captions win, damaged data is repaired", () => {
  const cards = envelopeCards({
    ...base,
    envelope: [
      { slot: "meja", caption: "Di sini kami akad" },
      { slot: "meja", caption: "duplicate" },
      { slot: "nope", caption: "x" },
      { slot: "gapura", caption: "  " },
    ] as never,
  });
  assert.deepEqual(
    cards.map((c) => [c.slot, c.caption]),
    [
      ["meja", "Di sini kami akad"],
      ["gapura", "Masuk lewat gapura ini"],
      ["teras", "Teras masjid"],
    ],
  );
});
test("envelope: only a full reordering with short captions is accepted", () => {
  const ok = [
    { slot: "teras", caption: "a" },
    { slot: "meja", caption: "b" },
    { slot: "gapura", caption: "c" },
  ];
  assert.equal(validEnvelope(ok), true);
  assert.equal(validEnvelope(ok.slice(1)), false);
  assert.equal(validEnvelope([ok[0], ok[0], ok[1]]), false);
  assert.equal(validEnvelope([{ ...ok[0], caption: " " }, ok[1], ok[2]]), false);
  assert.equal(validEnvelope([{ ...ok[0], caption: "x".repeat(61) }, ok[1], ok[2]]), false);
  assert.equal(validEnvelope("nope"), false);
});
