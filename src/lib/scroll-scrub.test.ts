import test from "node:test";
import assert from "node:assert/strict";
import { mapScrollProgressToTime, createSeekCoalescer, shouldIgnoreResize } from "./scroll-scrub.ts";

test("mapScrollProgressToTime clamps boundaries and preserves endpoints with linger", () => {
  assert.equal(mapScrollProgressToTime(-0.5, 10, 0.35), 0);
  assert.equal(mapScrollProgressToTime(0, 10, 0.35), 0);
  assert.equal(mapScrollProgressToTime(1, 10, 0.35), 10);
  assert.equal(mapScrollProgressToTime(1.5, 10, 0.35), 10);
  const a = mapScrollProgressToTime(0.4, 10, 0.4);
  const b = mapScrollProgressToTime(0.5, 10, 0.4);
  const c = mapScrollProgressToTime(0.6, 10, 0.4);
  assert.ok(a < b && b < c, "must stay strictly monotonic");
  assert.equal(mapScrollProgressToTime(0.5, 0, 0.35), 0);
  assert.equal(mapScrollProgressToTime(0.5, Number.NaN, 0.35), 0);
});

test("createSeekCoalescer queues latest target while decoder is seeking", () => {
  let busy = false;
  const applied: number[] = [];
  const coalescer = createSeekCoalescer(() => busy, (t) => { applied.push(t); busy = true; });
  coalescer.request(1.0);
  coalescer.request(2.0);
  coalescer.request(3.5);
  assert.deepEqual(applied, [1.0]);
  busy = false;
  coalescer.flush();
  assert.deepEqual(applied, [1.0, 3.5]);
  // Subsequent flush without new request is a no-op
  busy = false;
  coalescer.flush();
  assert.deepEqual(applied, [1.0, 3.5]);
});

test("shouldIgnoreResize ignores height-only resize on coarse pointers", () => {
  assert.equal(shouldIgnoreResize(390, 390, true), true);
  assert.equal(shouldIgnoreResize(390, 844, true), false);
  assert.equal(shouldIgnoreResize(1440, 1440, false), false);
});
