import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanGifts, giftAccounts } from "./letter.ts";

const one = { bank: " BCA ", number: "0383 053-096", holder: " Nadiya Ivana Dewi " };

test("gifts: trimmed, number stored as digits", () => {
  assert.deepEqual(cleanGifts([one]), [
    { bank: "BCA", number: "0383053096", holder: "Nadiya Ivana Dewi" },
  ]);
  assert.deepEqual(cleanGifts([]), []);
});
test("gifts: unusable input is rejected", () => {
  assert.equal(cleanGifts("x"), null);
  assert.equal(cleanGifts([one, one, one]), null);
  assert.equal(cleanGifts([{ ...one, number: "12ab5678" }]), null);
  assert.equal(cleanGifts([{ ...one, number: "123" }]), null);
  assert.equal(cleanGifts([{ ...one, bank: " " }]), null);
  assert.equal(cleanGifts([{ ...one, holder: "x".repeat(61) }]), null);
  assert.equal(cleanGifts([null]), null);
});
test("gifts: nothing stored or damaged data means no gift section", () => {
  assert.deepEqual(giftAccounts({ general: "", categories: {} }), []);
  assert.deepEqual(
    giftAccounts({ general: "", categories: {}, gifts: [{ bank: 1 }] as never }),
    [],
  );
});
