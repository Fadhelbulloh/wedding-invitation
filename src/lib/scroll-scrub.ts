export const CORRIDOR_PHASE_END = 0.5;

export interface BeatVisualState {
  opacity: number;
  translateY: number;
  active: boolean;
}

export interface UnifiedStageState {
  totalProgress: number;
  corridorProgress: number;
  stageProgress: number;
  quoteOpacity: number;
  endPosterOpacity: number;
  stageLayersOpacity: number;
  coupleOpacity: number;
  parallax: {
    bgScale: number;
    bgYPercent: number;
    midScale: number;
    midYPercent: number;
    coupleScale: number;
    coupleYPercent: number;
    fgScale: number;
    fgYPercent: number;
  };
  activeBeatIndex: number;
  beats: [BeatVisualState, BeatVisualState, BeatVisualState];
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 <= edge0) return x >= edge1 ? 1 : 0;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function computeQuoteOpacity(corridorProgress: number): number {
  const p = clamp01(corridorProgress);
  if (p <= 0.1 || p >= 0.54) return 0;
  if (p < 0.18) return smoothstep(0.1, 0.18, p);
  if (p > 0.44) return 1 - smoothstep(0.44, 0.54, p);
  return 1;
}

function computeBeatWindow(
  stageProgress: number,
  enterStart: number,
  holdStart: number,
  holdEnd: number,
  exitEnd: number,
  holdToEnd = false,
): { opacity: number; translateY: number } {
  const p = clamp01(stageProgress);
  if (p <= enterStart) return { opacity: 0, translateY: 16 };
  if (p < holdStart) {
    const e = smoothstep(enterStart, holdStart, p);
    return { opacity: e, translateY: 16 * (1 - e) };
  }
  if (holdToEnd || p <= holdEnd) {
    return { opacity: 1, translateY: 0 };
  }
  if (p < exitEnd) {
    const e = smoothstep(holdEnd, exitEnd, p);
    return { opacity: 1 - e, translateY: -12 * e };
  }
  return { opacity: 0, translateY: -12 };
}

export function computeUnifiedStageState(rawProgress: number): UnifiedStageState {
  const totalProgress = clamp01(rawProgress);
  const corridorProgress = clamp01(totalProgress / CORRIDOR_PHASE_END);
  const stageProgress = clamp01(
    (totalProgress - CORRIDOR_PHASE_END) / (1 - CORRIDOR_PHASE_END),
  );

  const quoteOpacity = computeQuoteOpacity(corridorProgress);
  const endPosterOpacity = smoothstep(0.95, 1, corridorProgress);
  const stageLayersOpacity = smoothstep(0, 0.14, stageProgress);

  const coupleEnter = smoothstep(0, 0.16, stageProgress);
  const coupleExit = smoothstep(0.28, 0.38, stageProgress);
  const coupleOpacity = coupleEnter * (1 - coupleExit);

  const rawBeats = [
    computeBeatWindow(stageProgress, 0.02, 0.12, 0.28, 0.36, false),
    computeBeatWindow(stageProgress, 0.36, 0.44, 0.62, 0.7, false),
    computeBeatWindow(stageProgress, 0.7, 0.78, 1, 1, true),
  ] as const;

  let activeBeatIndex = -1;
  for (let i = 0; i < rawBeats.length; i += 1) {
    if (rawBeats[i].opacity >= 0.4) {
      activeBeatIndex = i;
      break;
    }
  }

  const beats: [BeatVisualState, BeatVisualState, BeatVisualState] = [
    { ...rawBeats[0], active: activeBeatIndex === 0 },
    { ...rawBeats[1], active: activeBeatIndex === 1 },
    { ...rawBeats[2], active: activeBeatIndex === 2 },
  ];

  return {
    totalProgress,
    corridorProgress,
    stageProgress,
    quoteOpacity,
    endPosterOpacity,
    stageLayersOpacity,
    coupleOpacity,
    parallax: {
      bgScale: 1 + 0.05 * stageProgress,
      bgYPercent: -2 * stageProgress + 0,
      midScale: 1 + 0.1 * stageProgress,
      midYPercent: -5 * stageProgress + 0,
      coupleScale: 1 + 0.04 * stageProgress,
      coupleYPercent: -2 * stageProgress + 0,
      fgScale: 1 + 0.16 * stageProgress,
      fgYPercent: -8 * stageProgress + 0,
    },
    activeBeatIndex,
    beats,
  };
}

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
