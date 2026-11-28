export function mapScrollProgressToTime(progress: number, duration: number, linger = 0): number {
  if (!Number.isFinite(duration) || duration <= 0 || !Number.isFinite(progress)) return 0;
  if (progress <= 0) return 0;
  if (progress >= 1) return duration;
  const clampedLinger = Number.isFinite(linger) ? Math.min(0.6, Math.max(0, linger)) : 0;
  const curved = progress - (clampedLinger / (2 * Math.PI)) * Math.sin(2 * Math.PI * progress);
  return Math.min(duration, Math.max(0, curved * duration));
}

export function createSeekCoalescer(
  isSeeking: () => boolean,
  applySeek: (time: number) => void,
): { request: (time: number) => void; flush: () => void } {
  let pending: number | null = null;

  return {
    request(time: number) {
      if (!Number.isFinite(time)) return;
      if (isSeeking()) {
        pending = time;
        return;
      }
      pending = null;
      applySeek(time);
    },
    flush() {
      if (pending === null || isSeeking()) return;
      const next = pending;
      pending = null;
      applySeek(next);
    },
  };
}

export function shouldIgnoreResize(
  prevWidth: number,
  nextWidth: number,
  isCoarsePointer: boolean,
): boolean {
  return isCoarsePointer && prevWidth === nextWidth;
}
