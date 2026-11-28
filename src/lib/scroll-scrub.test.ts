import test from "node:test";
import assert from "node:assert/strict";
import {
  CORRIDOR_PHASE_END,
  computeQuoteOpacity,
  computeUnifiedStageState,
  createSeekCoalescer,
  mapScrollProgressToTime,
  shouldIgnoreResize,
} from "./scroll-scrub.ts";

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

test("computeQuoteOpacity fades cleanly inside early corridor only", () => {
  assert.equal(computeQuoteOpacity(0), 0);
  assert.equal(computeQuoteOpacity(0.1), 0);
  assert.ok(computeQuoteOpacity(0.14) > 0 && computeQuoteOpacity(0.14) < 1);
  assert.equal(computeQuoteOpacity(0.3), 1);
  assert.ok(computeQuoteOpacity(0.49) > 0 && computeQuoteOpacity(0.49) < 1);
  assert.equal(computeQuoteOpacity(0.54), 0);
  assert.equal(computeQuoteOpacity(1), 0);
});

test("computeUnifiedStageState hands off seamlessly from corridor end to mempelai beats", () => {
  const start = computeUnifiedStageState(0);
  assert.equal(start.corridorProgress, 0);
  assert.equal(start.stageProgress, 0);
  assert.equal(start.endPosterOpacity, 0);
  assert.equal(start.stageLayersOpacity, 0);
  assert.equal(start.activeBeatIndex, -1);

  const handoff = computeUnifiedStageState(CORRIDOR_PHASE_END);
  assert.equal(handoff.corridorProgress, 1);
  assert.equal(handoff.stageProgress, 0);
  assert.equal(handoff.endPosterOpacity, 1);
  assert.equal(handoff.stageLayersOpacity, 0);
  assert.equal(handoff.parallax.bgScale, 1);
  assert.equal(handoff.parallax.bgYPercent, 0);
  assert.equal(handoff.activeBeatIndex, -1);

  // Beat 0: Couple Hero
  const beat0 = computeUnifiedStageState(CORRIDOR_PHASE_END + 0.1);
  assert.equal(beat0.endPosterOpacity, 1);
  assert.equal(beat0.stageLayersOpacity, 1);
  assert.equal(beat0.coupleOpacity, 1);
  assert.equal(beat0.beats[0].opacity, 1);
  assert.equal(beat0.beats[0].active, true);
  assert.equal(beat0.activeBeatIndex, 0);
  assert.equal(beat0.beats[1].active, false);
  assert.equal(beat0.beats[2].active, false);

  // Beat 1: Groom Profile
  const beat1 = computeUnifiedStageState(CORRIDOR_PHASE_END + 0.26);
  assert.equal(beat1.coupleOpacity, 0);
  assert.equal(beat1.beats[1].opacity, 1);
  assert.equal(beat1.beats[1].active, true);
  assert.equal(beat1.activeBeatIndex, 1);
  assert.equal(beat1.beats[0].active, false);
  assert.equal(beat1.beats[2].active, false);

  // Beat 2: Bride Profile holds solid through release (totalProgress = 1)
  const end = computeUnifiedStageState(1);
  assert.equal(end.corridorProgress, 1);
  assert.equal(end.stageProgress, 1);
  assert.equal(end.endPosterOpacity, 1);
  assert.equal(end.beats[2].opacity, 1);
  assert.equal(end.beats[2].translateY, 0);
  assert.equal(end.beats[2].active, true);
  assert.equal(end.activeBeatIndex, 2);
});

test("computeUnifiedStageState enforces mutually exclusive active beat and safe bounds", () => {
  for (let i = -2; i <= 102; i += 1) {
    const state = computeUnifiedStageState(i / 100);
    const activeCount = state.beats.filter((b) => b.active).length;
    assert.ok(activeCount <= 1, `at progress ${i / 100}, expected <= 1 active beat`);
    const visibleCount = state.beats.filter((b) => b.opacity > 0).length;
    assert.ok(visibleCount <= 1, `at progress ${i / 100}, beats must not overlap`);
  }
  const nanState = computeUnifiedStageState(Number.NaN);
  assert.equal(nanState.totalProgress, 0);
  assert.equal(nanState.activeBeatIndex, -1);
});
